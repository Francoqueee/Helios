<?php

namespace App\Support;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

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
        $path = $file->store($directory, self::diskName());
        abort_if($path === false, 500, 'No se pudo guardar la imagen en el almacenamiento.');

        return $path;
    }

    public static function url(?string $path): ?string
    {
        return $path ? self::disk()->url($path) : null;
    }

    public static function delete(?string $path): void
    {
        if ($path) {
            self::disk()->delete($path);
        }
    }
}
