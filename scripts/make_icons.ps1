Add-Type -AssemblyName System.Drawing

$srcPath = "c:\project4\assets\streetlight-bg.jpg"
$src = [System.Drawing.Image]::FromFile($srcPath)

function Make-SquareBmp($img, $size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)
    
    $destRect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
    $srcRect = New-Object System.Drawing.Rectangle(0, 0, $img.Width, $img.Height)
    $g.DrawImage($img, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    return $bmp
}

function Make-RoundBmp($img, $size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)
    
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddEllipse(0, 0, $size, $size)
    $g.SetClip($path)
    
    $destRect = New-Object System.Drawing.Rectangle(0, 0, $size, $size)
    $srcRect = New-Object System.Drawing.Rectangle(0, 0, $img.Width, $img.Height)
    $g.DrawImage($img, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
    
    $path.Dispose()
    $g.Dispose()
    return $bmp
}

# Adaptive foreground: center the image nicely inside the canvas so it sits inside the safe zone (72/108 = ~67%)
function Make-AdaptiveFgBmp($img, $size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    $g.Clear([System.Drawing.Color]::Transparent)
    
    $fgSize = [int]($size * 0.86)
    $offset = [int](($size - $fgSize) / 2)
    
    $destRect = New-Object System.Drawing.Rectangle($offset, $offset, $fgSize, $fgSize)
    $srcRect = New-Object System.Drawing.Rectangle(0, 0, $img.Width, $img.Height)
    $g.DrawImage($img, $destRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
    $g.Dispose()
    return $bmp
}

# Background: Night sky matching the streetlight image
function Make-BgBmp($size) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 12, 22, 44))
    $g.FillRectangle($brush, 0, 0, $size, $size)
    $brush.Dispose()
    $g.Dispose()
    return $bmp
}

# 1. Update project root assets
Write-Host "Updating assets folder..."
$iconBmp = Make-SquareBmp $src 1024
$iconBmp.Save("c:\project4\assets\icon.png", [System.Drawing.Imaging.ImageFormat]::Png)
$iconBmp.Dispose()

$fgBmp = Make-AdaptiveFgBmp $src 512
$fgBmp.Save("c:\project4\assets\android-icon-foreground.png", [System.Drawing.Imaging.ImageFormat]::Png)
$fgBmp.Dispose()

$bgBmp = Make-BgBmp 512
$bgBmp.Save("c:\project4\assets\android-icon-background.png", [System.Drawing.Imaging.ImageFormat]::Png)
$bgBmp.Dispose()

$favBmp = Make-SquareBmp $src 48
$favBmp.Save("c:\project4\assets\favicon.png", [System.Drawing.Imaging.ImageFormat]::Png)
$favBmp.Dispose()

# 2. Update Android mipmap directories
$densities = @{
    "mipmap-mdpi"    = @{ icon = 48;  fg = 108 }
    "mipmap-hdpi"    = @{ icon = 72;  fg = 162 }
    "mipmap-xhdpi"   = @{ icon = 96;  fg = 216 }
    "mipmap-xxhdpi"  = @{ icon = 144; fg = 324 }
    "mipmap-xxxhdpi" = @{ icon = 192; fg = 432 }
}

$resBase = "c:\project4\android\app\src\main\res"

foreach ($k in $densities.Keys) {
    $dir = Join-Path $resBase $k
    if (Test-Path $dir) {
        $iconSize = $densities[$k].icon
        $fgSize = $densities[$k].fg
        
        Write-Host "Generating icons for $k (Icon: $iconSize, FG: $fgSize)..."
        
        # Save ic_launcher.png
        $sq = Make-SquareBmp $src $iconSize
        $sq.Save((Join-Path $dir "ic_launcher.png"), [System.Drawing.Imaging.ImageFormat]::Png)
        $sq.Dispose()
        
        # Save ic_launcher_round.png
        $rd = Make-RoundBmp $src $iconSize
        $rd.Save((Join-Path $dir "ic_launcher_round.png"), [System.Drawing.Imaging.ImageFormat]::Png)
        $rd.Dispose()
        
        # Save ic_launcher_foreground.png
        $af = Make-AdaptiveFgBmp $src $fgSize
        $af.Save((Join-Path $dir "ic_launcher_foreground.png"), [System.Drawing.Imaging.ImageFormat]::Png)
        $af.Dispose()
        
        # Save ic_launcher_background.png
        $ab = Make-BgBmp $fgSize
        $ab.Save((Join-Path $dir "ic_launcher_background.png"), [System.Drawing.Imaging.ImageFormat]::Png)
        $ab.Dispose()
        
        # Remove old webp files to avoid duplicates
        @("ic_launcher.webp", "ic_launcher_round.webp", "ic_launcher_foreground.webp", "ic_launcher_background.webp") | ForEach-Object {
            $w = Join-Path $dir $_
            if (Test-Path $w) {
                Remove-Item $w -Force
            }
        }
    }
}

$src.Dispose()
Write-Host "All icons generated successfully!"

