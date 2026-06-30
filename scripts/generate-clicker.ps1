$sampleRate = 44100
$durationSeconds = 0.085
$sampleCount = [int]($sampleRate * $durationSeconds)
$rawSamples = New-Object 'System.Double[]' $sampleCount
$samples = New-Object 'System.Int16[]' $sampleCount
$random = [System.Random]::new(20260630)

function Get-ImpactSample {
  param(
    [double]$Elapsed,
    [double]$Amplitude,
    [double]$Noise
  )

  if ($Elapsed -lt 0) {
    return 0.0
  }

  $snap = $Noise * [Math]::Exp(-260.0 * $Elapsed)
  $metal = (
    [Math]::Sin(2.0 * [Math]::PI * 2850.0 * $Elapsed) +
    0.55 * [Math]::Sin(2.0 * [Math]::PI * 5150.0 * $Elapsed) +
    0.25 * [Math]::Sin(2.0 * [Math]::PI * 7350.0 * $Elapsed)
  ) * [Math]::Exp(-105.0 * $Elapsed)
  $strike = [Math]::Sin(2.0 * [Math]::PI * 1250.0 * $Elapsed) * [Math]::Exp(-900.0 * $Elapsed)

  return $Amplitude * (0.58 * $snap + 0.32 * $metal + 0.30 * $strike)
}

for ($index = 0; $index -lt $sampleCount; $index++) {
  $time = $index / $sampleRate
  $noise = ($random.NextDouble() * 2.0) - 1.0
  $value = (Get-ImpactSample -Elapsed $time -Amplitude 1.0 -Noise $noise) +
    (Get-ImpactSample -Elapsed ($time - 0.027) -Amplitude 0.52 -Noise $noise)
  $rawSamples[$index] = $value
}

$rawPeak = ($rawSamples | ForEach-Object { [Math]::Abs($_) } | Measure-Object -Maximum).Maximum
$compression = 2.4
$compressedPeak = [Math]::Tanh($compression)

for ($index = 0; $index -lt $sampleCount; $index++) {
  $normalized = $rawSamples[$index] / $rawPeak
  $compressed = [Math]::Tanh($normalized * $compression) / $compressedPeak
  $samples[$index] = [int16]($compressed * 0.98 * 32767.0)
}

$outputPath = Join-Path $PSScriptRoot '..\assets\click.wav'
$stream = [System.IO.File]::Create($outputPath)
$writer = [System.IO.BinaryWriter]::new($stream)
$dataLength = $sampleCount * 2

try {
  $writer.Write([System.Text.Encoding]::ASCII.GetBytes('RIFF'))
  $writer.Write([int](36 + $dataLength))
  $writer.Write([System.Text.Encoding]::ASCII.GetBytes('WAVE'))
  $writer.Write([System.Text.Encoding]::ASCII.GetBytes('fmt '))
  $writer.Write([int]16)
  $writer.Write([int16]1)
  $writer.Write([int16]1)
  $writer.Write([int]$sampleRate)
  $writer.Write([int]($sampleRate * 2))
  $writer.Write([int16]2)
  $writer.Write([int16]16)
  $writer.Write([System.Text.Encoding]::ASCII.GetBytes('data'))
  $writer.Write([int]$dataLength)

  foreach ($sample in $samples) {
    $writer.Write($sample)
  }
}
finally {
  $writer.Dispose()
  $stream.Dispose()
}
