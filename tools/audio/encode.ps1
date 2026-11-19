# Encodes tools/audio/synth.py output to mono mp3 with the Windows machine's
# ffmpeg. Music gets a lower bitrate; short effects keep more detail.
# Usage: powershell -File encode.ps1 <wav_dir> <mp3_dir>
param([string]$WavDir, [string]$Mp3Dir)
$ffmpeg = 'C:/ffmpeg/bin/ffmpeg.exe'
New-Item -ItemType Directory -Force $Mp3Dir | Out-Null
Get-ChildItem $WavDir -Filter *.wav | ForEach-Object {
    $rate = if ($_.BaseName -like 'bgm*') { '64k' } else { '96k' }
    & $ffmpeg -y -loglevel error -i $_.FullName -ac 1 -ar 32000 -codec:a libmp3lame -b:a $rate (Join-Path $Mp3Dir ($_.BaseName + '.mp3'))
    "ENCODED $($_.BaseName) exit=$LASTEXITCODE"
}
