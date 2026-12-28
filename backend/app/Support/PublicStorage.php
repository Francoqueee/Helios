<?php

namespace App\Support;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Disco público para imágenes subidas (retratos, galería, poses de mercaderes, ítems).
 * En local y tests usa 'public'; en producción (Render) usa 's3' (Supabase Storage / R2)
 * mediante la variable FILESYSTEM_PUBLIC_DISK=s3.
 */
class PublicStorage
{
    public static function diskName(): string
    {
        return (string) config('filesystems.public_disk', 'public');
    }

    public static function disk(): Filesystem
    {
        return Storage::disk(self::diskName());
    }

    public static function store(UploadedFile $file, string $directory): string
    {
        $path = trim($directory, '/').'/'.$file->hashName();

        try {
            $contents = file_get_contents($file->getRealPath());
            abort_if($contents === false, 500, 'No se pudo leer el archivo temporal de la imagen.');

            $options = [];
            if ($mime = $file->getMimeType()) {
                $options['ContentType'] = $mime;
            }

            $ok = self::disk()->put($path, $contents, $options);
            abort_if($ok === false, 500, 'No se pudo guardar la imagen en el almacenamiento.');

            return $path;
        } catch (Throwable $e) {
            if ($e instanceof \Symfony\Component\HttpKernel\Exception\HttpExceptionInterface) {
                throw $e;
            }

            Log::error('Error subiendo imagen a almacenamiento', [
                'disk' => self::diskName(),
                'bucket' => config('filesystems.disks.s3.bucket'),
                'path' => $path,
                'error' => $e->getMessage(),
            ]);

            abort(500, 'Error al subir la imagen al almacenamiento: '.$e->getMessage());
        }
    }

    public static function url(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        $url = self::disk()->url($path);

        // Si en Render quedó AWS_URL con el nombre del bucket en otra capitalización (ej: /public/helios vs Helios),
        // lo alineamos con AWS_BUCKET para que las URLs públicas de Supabase no devuelvan 404.
        if (self::diskName() === 's3') {
            $bucket = (string) config('filesystems.disks.s3.bucket', '');
            if ($bucket !== '') {
                $url = preg_replace(
                    '#/storage/v1/object/public/'.preg_quote($bucket, '#').'/#i',
                    '/storage/v1/object/public/'.$bucket.'/',
                    $url,
                    1
                ) ?? $url;
            }
        }

        return $url;
    }

    public static function delete(?string $path): void
    {
        if ($path) {
            try {
                self::disk()->delete($path);
            } catch (Throwable $e) {
                Log::warning('No se pudo borrar imagen anterior del almacenamiento', [
                    'disk' => self::diskName(),
                    'path' => $path,
                    'error' => $e->getMessage(),
                ]);
            }
        }
    }
}
