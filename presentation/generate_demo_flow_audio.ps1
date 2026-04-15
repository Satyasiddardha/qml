param(
    [string]$InputScript = "presentation/DEMO_FLOW_2MIN_NARRATION.txt",
    [string]$OutputAudio = "presentation/DEMO_FLOW_2MIN_AUDIO.wav",
    [int]$Rate = -1
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path -LiteralPath $InputScript)) {
    throw "Input script not found: $InputScript"
}

$raw = Get-Content -LiteralPath $InputScript -Raw
$lines = $raw -split "`r?`n" | Where-Object { $_.Trim().Length -gt 0 }
if ($lines.Count -gt 0 -and $lines[0] -match "^2-Minute Demo Narration$") {
    if ($lines.Count -gt 1) {
        $lines = $lines[1..($lines.Count - 1)]
    } else {
        $lines = @()
    }
}
$text = ($lines -join " ").Trim()
if ([string]::IsNullOrWhiteSpace($text)) {
    throw "Narration text is empty after preprocessing."
}

if (Test-Path -LiteralPath $OutputAudio) {
    Remove-Item -LiteralPath $OutputAudio -Force
}

$generated = $false

try {
    Add-Type -AssemblyName System.Speech
    $synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
    $synth.Rate = $Rate
    try { $synth.SelectVoice("Microsoft Zira Desktop") } catch { }
    $synth.SetOutputToWaveFile($OutputAudio)
    $synth.Speak($text)
    $synth.Dispose()
    $generated = $true
} catch {
    $generated = $false
}

if (-not $generated) {
    $voice = New-Object -ComObject SAPI.SpVoice
    $stream = New-Object -ComObject SAPI.SpFileStream
    $stream.Open((Resolve-Path (Split-Path -Path $OutputAudio -Parent)).Path + "\" + (Split-Path -Path $OutputAudio -Leaf), 3, $false)
    $voice.AudioOutputStream = $stream
    $voice.Rate = $Rate
    [void]$voice.Speak($text)
    $stream.Close()
}

if (-not (Test-Path -LiteralPath $OutputAudio)) {
    throw "Failed to generate audio file: $OutputAudio"
}

$bytes = [System.IO.File]::ReadAllBytes((Resolve-Path -LiteralPath $OutputAudio).Path)
$channels = [BitConverter]::ToInt16($bytes, 22)
$sampleRate = [BitConverter]::ToInt32($bytes, 24)
$bitsPerSample = [BitConverter]::ToInt16($bytes, 34)

# Scan for the "data" chunk and read its size as UInt32 to avoid signed-overflow durations.
$dataChunkOffset = [Array]::IndexOf($bytes, [byte][char]"d")
while ($dataChunkOffset -ge 0 -and ($dataChunkOffset + 3 -lt $bytes.Length)) {
    if ([System.Text.Encoding]::ASCII.GetString($bytes, $dataChunkOffset, 4) -eq "data") {
        break
    }
    $next = [Array]::IndexOf($bytes, [byte][char]"d", $dataChunkOffset + 1)
    if ($next -le $dataChunkOffset) {
        $dataChunkOffset = -1
    } else {
        $dataChunkOffset = $next
    }
}
$dataSize = if ($dataChunkOffset -ge 0 -and ($dataChunkOffset + 8 -le $bytes.Length)) {
    [BitConverter]::ToUInt32($bytes, $dataChunkOffset + 4)
} else {
    0
}
$duration = if ($sampleRate -gt 0 -and $channels -gt 0 -and $bitsPerSample -gt 0 -and $dataSize -gt 0) {
    [Math]::Round($dataSize / ($sampleRate * $channels * ($bitsPerSample / 8)), 2)
} else {
    0
}

[PSCustomObject]@{
    OutputAudio      = (Resolve-Path -LiteralPath $OutputAudio).Path
    SizeBytes        = (Get-Item -LiteralPath $OutputAudio).Length
    DurationSeconds  = $duration
    SampleRate       = $sampleRate
    Channels         = $channels
    BitsPerSample    = $bitsPerSample
} | Format-List
