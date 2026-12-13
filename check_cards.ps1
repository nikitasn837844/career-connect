Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile('client\src\assets\Student, Company, and Alumni Cards.png')
Write-Host "Image Size: $($img.Width) x $($img.Height)"
$img.Dispose()
