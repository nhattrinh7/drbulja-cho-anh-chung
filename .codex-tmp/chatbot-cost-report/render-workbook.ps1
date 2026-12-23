$ErrorActionPreference = 'Stop'

$repoRoot = 'D:\work\DrBulja\drbulja-v14.9.3-home-locale-hotfix\drbulja-v14.9.3-home-locale-hotfix'
$xlsxPath = Join-Path $repoRoot 'outputs\chatbot-cost-comparison-20261127\chi-phi-chatbot-gpt-4o-mini-va-deepseek.xlsx'
$previewDir = Join-Path $repoRoot '.codex-tmp\chatbot-cost-report\previews'

Add-Type -AssemblyName System.Drawing

function Convert-OleColor([int]$value) {
	try {
		return [System.Drawing.ColorTranslator]::FromOle($value)
	} catch {
		return [System.Drawing.Color]::White
	}
}

$excel = $null
$workbook = $null
try {
	$excel = New-Object -ComObject Excel.Application
	$excel.Visible = $false
	$excel.DisplayAlerts = $false
	$workbook = $excel.Workbooks.Open($xlsxPath, 0, $true)
	$excel.CalculateFullRebuild()

	foreach ($sheet in $workbook.Worksheets) {
		$used = $sheet.UsedRange
		$firstRow = $used.Row
		$firstCol = $used.Column
		$rowCount = $used.Rows.Count
		$colCount = $used.Columns.Count
		$columnPoints = @()
		$rowPoints = @()
		for ($col = 0; $col -lt $colCount; $col += 1) {
			$columnPoints += [double]$sheet.Cells.Item($firstRow, $firstCol + $col).Width
		}
		for ($row = 0; $row -lt $rowCount; $row += 1) {
			$rowPoints += [double]$sheet.Cells.Item($firstRow + $row, $firstCol).Height
		}
		$rawWidth = (($columnPoints | Measure-Object -Sum).Sum * 96 / 72) + 20
		$rawHeight = (($rowPoints | Measure-Object -Sum).Sum * 96 / 72) + 20
		$scale = [math]::Min(1, [math]::Min(3600 / $rawWidth, 2600 / $rawHeight))
		$width = [math]::Max(400, [int]($rawWidth * $scale))
		$height = [math]::Max(250, [int]($rawHeight * $scale))
		$bitmap = [System.Drawing.Bitmap]::new($width, $height)
		$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
		$graphics.Clear([System.Drawing.Color]::White)
		$graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::ClearTypeGridFit
		$gridPen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(220, 220, 220), 1)
		$xPositions = @(10.0)
		for ($col = 0; $col -lt $colCount; $col += 1) {
			$xPositions += $xPositions[-1] + ($columnPoints[$col] * 96 / 72 * $scale)
		}
		$yPositions = @(10.0)
		for ($row = 0; $row -lt $rowCount; $row += 1) {
			$yPositions += $yPositions[-1] + ($rowPoints[$row] * 96 / 72 * $scale)
		}

		for ($row = 0; $row -lt $rowCount; $row += 1) {
			for ($col = 0; $col -lt $colCount; $col += 1) {
				$cell = $sheet.Cells.Item($firstRow + $row, $firstCol + $col)
				$drawCell = $cell
				$cellRow = $row
				$cellCol = $col
				$cellWidth = $xPositions[$col + 1] - $xPositions[$col]
				$cellHeight = $yPositions[$row + 1] - $yPositions[$row]
				if ($cell.MergeCells) {
					$merge = $cell.MergeArea
					if ($cell.Address() -ne $merge.Cells.Item(1, 1).Address()) {
						continue
					}
					$cellRow = $merge.Row - $firstRow
					$cellCol = $merge.Column - $firstCol
					$cellWidth = [double]$merge.Width * 96 / 72 * $scale
					$cellHeight = [double]$merge.Height * 96 / 72 * $scale
				}
				$x = $xPositions[$cellCol]
				$y = $yPositions[$cellRow]
				$rect = [System.Drawing.RectangleF]::new([float]$x, [float]$y, [float]$cellWidth, [float]$cellHeight)
				$fill = [System.Drawing.SolidBrush]::new((Convert-OleColor ([int]$drawCell.Interior.Color)))
				$graphics.FillRectangle($fill, $rect)
				$graphics.DrawRectangle($gridPen, $x, $y, $cellWidth, $cellHeight)
				$fill.Dispose()
				$text = [string]$drawCell.Text
				if ($text.Length -gt 0) {
					$style = [System.Drawing.FontStyle]::Regular
					if ($drawCell.Font.Bold) { $style = $style -bor [System.Drawing.FontStyle]::Bold }
					if ($drawCell.Font.Italic) { $style = $style -bor [System.Drawing.FontStyle]::Italic }
					$fontSize = [math]::Max(6, [double]$drawCell.Font.Size * $scale)
					$font = [System.Drawing.Font]::new('Arial', [float]$fontSize, $style)
					$brush = [System.Drawing.SolidBrush]::new((Convert-OleColor ([int]$drawCell.Font.Color)))
					$format = [System.Drawing.StringFormat]::new()
					$format.LineAlignment = [System.Drawing.StringAlignment]::Center
					if ($drawCell.HorizontalAlignment -eq -4108) {
						$format.Alignment = [System.Drawing.StringAlignment]::Center
					} elseif ($drawCell.HorizontalAlignment -eq -4152) {
						$format.Alignment = [System.Drawing.StringAlignment]::Far
					} else {
						$format.Alignment = [System.Drawing.StringAlignment]::Near
					}
					$textRect = [System.Drawing.RectangleF]::new([float]($x + 3), [float]($y + 2), [float][math]::Max(1, $cellWidth - 6), [float][math]::Max(1, $cellHeight - 4))
					$graphics.DrawString($text, $font, $brush, $textRect, $format)
					$format.Dispose()
					$brush.Dispose()
					$font.Dispose()
				}
				[System.Runtime.InteropServices.Marshal]::ReleaseComObject($cell) | Out-Null
			}
		}
		$name = switch ($sheet.Name) {
			'Tổng hợp' { 'tong-hop.png' }
			'Chi tiết' { 'chi-tiet.png' }
			default { 'nguon-gia-dinh.png' }
		}
		$bitmap.Save((Join-Path $previewDir $name), [System.Drawing.Imaging.ImageFormat]::Png)
		$gridPen.Dispose()
		$graphics.Dispose()
		$bitmap.Dispose()
		[System.Runtime.InteropServices.Marshal]::ReleaseComObject($used) | Out-Null
	}
	$workbook.Close($false)
	[System.Runtime.InteropServices.Marshal]::ReleaseComObject($workbook) | Out-Null
	$workbook = $null
	Get-ChildItem -LiteralPath $previewDir -Filter '*.png' | Select-Object Name, Length, FullName
} finally {
	if ($workbook) {
		try { $workbook.Close($false) } catch {}
		[System.Runtime.InteropServices.Marshal]::ReleaseComObject($workbook) | Out-Null
	}
	if ($excel) {
		$excel.Quit()
		[System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
	}
	[gc]::Collect()
	[gc]::WaitForPendingFinalizers()
}
