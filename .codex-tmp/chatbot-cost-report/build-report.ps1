$ErrorActionPreference = 'Stop'

$repoRoot = 'D:\work\DrBulja\drbulja-v14.9.3-home-locale-hotfix\drbulja-v14.9.3-home-locale-hotfix'
$outputDir = Join-Path $repoRoot 'outputs\chatbot-cost-comparison-20261127'
$previewDir = Join-Path $repoRoot '.codex-tmp\chatbot-cost-report\previews'
$xlsxPath = Join-Path $outputDir 'chi-phi-chatbot-gpt-4o-mini-va-deepseek.xlsx'

New-Item -ItemType Directory -Force -Path $outputDir, $previewDir | Out-Null

$gptRows = @(
	@{ Time = '2026-11-27 14:34:25'; Type = 'Trả lời'; Id = '01a21bed-4b89-778a-b8b7-827d7d5fd4d0'; Input = 8912; Cached = 0; Output = 393; Gateway = 0.0007863 },
	@{ Time = '2026-11-27 14:34:06'; Type = 'Trả lời'; Id = '01a21bed-0002-7073-bb59-4a4783631ed7'; Input = 8780; Cached = 0; Output = 379; Gateway = 0.0007722 },
	@{ Time = '2026-11-27 14:34:04'; Type = 'Resolver'; Id = '01a21bec-f611-7482-898e-618e1902c733'; Input = 1795; Cached = 0; Output = 56; Gateway = 0.000151425 },
	@{ Time = '2026-11-27 14:33:27'; Type = 'Trả lời'; Id = '01a21bec-6624-75e7-af09-e639fce312d2'; Input = 5142; Cached = 0; Output = 259; Gateway = 0.00046335 },
	@{ Time = '2026-11-27 14:33:24'; Type = 'Resolver'; Id = '01a21bec-5b64-76a4-9c89-af9839bc1e95'; Input = 1558; Cached = 0; Output = 46; Gateway = 0.00013065 },
	@{ Time = '2026-11-27 14:32:15'; Type = 'Trả lời'; Id = '01a21beb-4d08-7276-9c43-f3e8fe4a98a2'; Input = 9930; Cached = 0; Output = 546; Gateway = 0.00090855 },
	@{ Time = '2026-11-27 14:30:57'; Type = 'Trả lời'; Id = '01a21bea-1e6a-76b2-a629-fca7febe8628'; Input = 9822; Cached = 0; Output = 531; Gateway = 0.00089595 },
	@{ Time = '2026-11-27 14:30:22'; Type = 'Trả lời'; Id = '01a21be9-9371-741f-9c57-26aee9907074'; Input = 9002; Cached = 1024; Output = 470; Gateway = 0.00077775 },
	@{ Time = '2026-11-27 14:30:19'; Type = 'Resolver'; Id = '01a21be9-8996-72d4-b847-d1ae3faf4e88'; Input = 1532; Cached = 0; Output = 70; Gateway = 0.0001359 },
	@{ Time = '2026-11-27 14:28:48'; Type = 'Trả lời'; Id = '01a21be8-25aa-719e-b81c-46e2e402b151'; Input = 10331; Cached = 0; Output = 472; Gateway = 0.000916425 }
)

$deepRows = @(
	@{ Time = '2026-11-27 14:21:10'; Input = 9832; Output = 740; Neurons = 338.6094665527344 },
	@{ Time = '2026-11-27 14:20:43'; Input = 9218; Output = 833; Neurons = 332.00946044921875 },
	@{ Time = '2026-11-27 14:20:06'; Input = 5462; Output = 458; Neurons = 188.6640167236328 },
	@{ Time = '2026-11-27 14:19:06'; Input = 10144; Output = 859; Neurons = 360.1003723144531 },
	@{ Time = '2026-11-27 14:18:07'; Input = 10028; Output = 470; Neurons = 312.7898254394531 },
	@{ Time = '2026-11-27 14:17:23'; Input = 9004; Output = 783; Neurons = 300.1920166015625 },
	@{ Time = '2026-11-27 14:15:59'; Input = 10310; Output = 423; Neurons = 308.51129150390625 },
	@{ Time = '2026-11-27 14:15:32'; Input = 10995; Output = 407; Neurons = 335.7109069824219 },
	@{ Time = '2026-11-27 14:14:17'; Input = 7847; Output = 305; Neurons = 247.28182983398438 },
	@{ Time = '2026-11-26 13:25:32'; Input = 9702; Output = 650; Neurons = 325.2458190917969 }
)

$gptInput = ($gptRows | ForEach-Object { $_['Input'] } | Measure-Object -Sum).Sum
$gptCached = ($gptRows | ForEach-Object { $_['Cached'] } | Measure-Object -Sum).Sum
$gptOutput = ($gptRows | ForEach-Object { $_['Output'] } | Measure-Object -Sum).Sum
$gptGateway = ($gptRows | ForEach-Object { $_['Gateway'] } | Measure-Object -Sum).Sum
$gptGross = (($gptInput - $gptCached) * 0.15 + $gptCached * 0.075 + $gptOutput * 0.60) / 1000000
$deepInput = ($deepRows | ForEach-Object { $_['Input'] } | Measure-Object -Sum).Sum
$deepOutput = ($deepRows | ForEach-Object { $_['Output'] } | Measure-Object -Sum).Sum
$deepNeurons = ($deepRows | ForEach-Object { $_['Neurons'] } | Measure-Object -Sum).Sum
$deepCached = 4544
$deepGross = $deepNeurons * 0.011 / 1000
$deepBilled = $deepRows[-1]['Neurons'] * 0.011 / 1000

$excel = $null
$workbook = $null
try {
	$excel = New-Object -ComObject Excel.Application
	$excel.Visible = $false
	$excel.DisplayAlerts = $false
	$excel.ScreenUpdating = $false
	$workbook = $excel.Workbooks.Add()
	while ($workbook.Worksheets.Count -lt 3) {
		[void]$workbook.Worksheets.Add()
	}
	while ($workbook.Worksheets.Count -gt 3) {
		$workbook.Worksheets.Item($workbook.Worksheets.Count).Delete()
	}

	$summary = $workbook.Worksheets.Item(1)
	$detail = $workbook.Worksheets.Item(2)
	$sources = $workbook.Worksheets.Item(3)
	$summary.Name = 'Tổng hợp'
	$detail.Name = 'Chi tiết'
	$sources.Name = 'Nguồn & giả định'

	foreach ($sheet in @($summary, $detail, $sources)) {
		$sheet.Cells.Font.Name = 'Arial'
		$sheet.Cells.Font.Size = 10
		$sheet.Activate()
		$excel.ActiveWindow.DisplayGridlines = $false
	}

	$summary.Range('A1:M1').Merge()
	$summary.Range('A1').Value2 = 'BÁO CÁO CHI PHÍ CHATBOT THEO MODEL'
	$summary.Range('A2:M2').Merge()
	$summary.Range('A2').Value2 = 'Phạm vi: 10 request gần nhất của mỗi model | Múi giờ: Asia/Bangkok (UTC+7)'
	$summary.Range('A4:M4').Merge()
	$summary.Range('A4').Value2 = 'Kết luận: DeepSeek có chi phí gross cao hơn trong mẫu này, nhưng 9 lượt ngày 27/11 nằm trong hạn mức 10.000 neurons miễn phí/ngày. GPT-4o mini dùng OpenAI BYOK nên chi phí chính là giá OpenAI, không phải ước tính cost cũ của AI Gateway.'
	$summary.Range('A6:M6').Merge()
	$summary.Range('A6').Value2 = 'TỔNG HỢP CHI PHÍ'
	$summary.Range('A7:M7').Value2 = @('Model','Phạm vi mẫu','Request','Trả lời','Resolver','Input token','Cached input','Output token','Tổng token','CF Gateway estimate (USD)','Gross/provider (USD)','Ước tính billed (USD)','Gross/request (USD)')
	$summary.Range('A8').Value2 = 'openai/gpt-4o-mini'
	$summary.Range('B8').Value2 = '10 model requests: 7 trả lời + 3 resolver'
	$summary.Range('A9').Value2 = '@cf/deepseek-ai/deepseek-v4.1-flash-1017'
	$summary.Range('B9').Value2 = '10 lượt trả lời gần nhất'
	foreach ($row in 8..9) {
		$summary.Range('C' + $row).Formula = '=COUNTIF(''Chi tiết''!$C$8:$C$27,A' + $row + ')'
		$summary.Range('D' + $row).Formula = '=COUNTIFS(''Chi tiết''!$C$8:$C$27,A' + $row + ',''Chi tiết''!$D$8:$D$27,"Trả lời")'
		$summary.Range('E' + $row).Formula = '=COUNTIFS(''Chi tiết''!$C$8:$C$27,A' + $row + ',''Chi tiết''!$D$8:$D$27,"Resolver")'
		$summary.Range('F' + $row).Formula = '=SUMIF(''Chi tiết''!$C$8:$C$27,A' + $row + ',''Chi tiết''!$G$8:$G$27)'
		$summary.Range('G' + $row).Formula = '=SUMIF(''Chi tiết''!$C$8:$C$27,A' + $row + ',''Chi tiết''!$H$8:$H$27)'
		$summary.Range('H' + $row).Formula = '=SUMIF(''Chi tiết''!$C$8:$C$27,A' + $row + ',''Chi tiết''!$I$8:$I$27)'
		$summary.Range('I' + $row).Formula = '=F' + $row + '+H' + $row
		$summary.Range('J' + $row).Formula = '=SUMIF(''Chi tiết''!$C$8:$C$27,A' + $row + ',''Chi tiết''!$K$8:$K$27)'
		$summary.Range('K' + $row).Formula = '=SUMIF(''Chi tiết''!$C$8:$C$27,A' + $row + ',''Chi tiết''!$L$8:$L$27)'
		$summary.Range('L' + $row).Formula = '=SUMIF(''Chi tiết''!$C$8:$C$27,A' + $row + ',''Chi tiết''!$M$8:$M$27)'
		$summary.Range('M' + $row).Formula = '=K' + $row + '/C' + $row
	}
	$summary.Range('A10').Value2 = 'TỔNG'
	$summary.Range('B10').Value2 = '20 request thuộc 2 model'
	foreach ($col in 'C','D','E','F','G','H','I','J','K','L') {
		$summary.Range($col + '10').Formula = '=SUM(' + $col + '8:' + $col + '9)'
	}
	$summary.Range('M10').Formula = '=K10/C10'
	$summary.Range('A12:M12').Merge()
	$summary.Range('A12').Value2 = 'Lưu ý so sánh: mẫu GPT gồm 7 lần tạo câu trả lời và 3 lần resolver; mẫu DeepSeek gồm 10 lần tạo câu trả lời. Không dùng tổng chi phí để kết luận model nào rẻ hơn cho cùng một câu hỏi nếu chưa chuẩn hóa cùng loại request và cùng prompt.'
	$summary.Range('A14:M14').Merge()
	$summary.Range('A14').Value2 = 'ĐỊNH NGHĨA'
	$summary.Range('A15').Value2 = 'Gross/provider'
	$summary.Range('B15:M15').Merge()
	$summary.Range('B15').Value2 = 'Chi phí trước hạn mức miễn phí; GPT dùng giá OpenAI, DeepSeek dùng neurons thực tế × 0,011 USD/1.000 neurons.'
	$summary.Range('A16').Value2 = 'Ước tính billed'
	$summary.Range('B16:M16').Merge()
	$summary.Range('B16').Value2 = 'Ước tính phần thực sự phát sinh sau ưu đãi. DeepSeek: 9 lượt ngày 27/11 ước tính 0 USD; lượt ngày 26/11 phát sinh sau khi tổng ngày đã vượt 10.000 neurons.'
	$summary.Range('A17').Value2 = 'CF Gateway estimate'
	$summary.Range('B17:M17').Merge()
	$summary.Range('B17').Value2 = 'Giá trị cost do AI Gateway ghi cho GPT. Giá trị này thấp hơn 50% so với phép tính theo giá OpenAI hiện hành, nên không dùng làm chi phí chính.'

	$detail.Range('A1:O1').Merge()
	$detail.Range('A1').Value2 = 'CHI TIẾT 20 REQUEST CHATBOT'
	$detail.Range('A2:O2').Merge()
	$detail.Range('A2').Value2 = 'Không chứa nội dung câu hỏi hoặc câu trả lời; chỉ lưu metadata sử dụng.'
	$detail.Range('A4:O4').Merge()
	$detail.Range('A4').Value2 = 'DeepSeek cached input không có trường riêng trong GraphQL; được suy ra từ neurons và bảng quy đổi chính thức, sau đó làm tròn về số token.'
	$detail.Range('A6:O6').Merge()
	$detail.Range('A6').Value2 = 'DỮ LIỆU CHI TIẾT'
	$detail.Range('A7:O7').Value2 = @('STT','Thời gian Bangkok','Model','Loại request','Log ID / khóa','Thành công','Input token','Cached input','Output token','Tổng token','CF Gateway estimate (USD)','Gross/provider (USD)','Ước tính billed (USD)','Neurons','Ghi chú')

	$excelRow = 8
	$sequence = 1
	foreach ($item in $gptRows) {
		$detail.Range('A' + $excelRow).Value2 = $sequence
		$detail.Range('B' + $excelRow).Value = [datetime]::ParseExact($item['Time'], 'yyyy-MM-dd HH:mm:ss', [System.Globalization.CultureInfo]::InvariantCulture)
		$detail.Range('C' + $excelRow).Value2 = 'openai/gpt-4o-mini'
		$detail.Range('D' + $excelRow).Value2 = [string]$item['Type']
		$detail.Range('E' + $excelRow).Value2 = [string]$item['Id']
		$detail.Range('F' + $excelRow).Value2 = 'Có'
		$detail.Range('G' + $excelRow).Value2 = [double]$item['Input']
		$detail.Range('H' + $excelRow).Value2 = [double]$item['Cached']
		$detail.Range('I' + $excelRow).Value2 = [double]$item['Output']
		$detail.Range('J' + $excelRow).Formula = '=G' + $excelRow + '+I' + $excelRow
		$detail.Range('K' + $excelRow).Value2 = [double]$item['Gateway']
		$detail.Range('L' + $excelRow).Formula = '=((G' + $excelRow + '-H' + $excelRow + ')*''Nguồn & giả định''!$B$5+H' + $excelRow + '*''Nguồn & giả định''!$B$6+I' + $excelRow + '*''Nguồn & giả định''!$B$7)/1000000'
		$detail.Range('M' + $excelRow).Formula = '=L' + $excelRow
		$detail.Range('O' + $excelRow).Value2 = 'OpenAI BYOK alias default qua AI Gateway default'
		$excelRow += 1
		$sequence += 1
	}

	$deepIndex = 0
	foreach ($item in $deepRows) {
		$detail.Range('A' + $excelRow).Value2 = $sequence
		$detail.Range('B' + $excelRow).Value = [datetime]::ParseExact($item['Time'], 'yyyy-MM-dd HH:mm:ss', [System.Globalization.CultureInfo]::InvariantCulture)
		$detail.Range('C' + $excelRow).Value2 = '@cf/deepseek-ai/deepseek-v4.1-flash-1017'
		$detail.Range('D' + $excelRow).Value2 = 'Trả lời'
		$deepKey = '@cf/deepseek-ai/deepseek-v4.1-flash-1017|' + ([string]$item['Time']) + '+07:00'
		$detail.Range('E' + $excelRow).Value2 = [string]$deepKey
		$detail.Range('F' + $excelRow).Value2 = 'Có'
		$detail.Range('G' + $excelRow).Value2 = [double]$item['Input']
		$detail.Range('H' + $excelRow).Formula = '=MAX(0,ROUND((G' + $excelRow + '*''Nguồn & giả định''!$B$15/1000000+I' + $excelRow + '*''Nguồn & giả định''!$B$17/1000000-N' + $excelRow + ')/((''Nguồn & giả định''!$B$15-''Nguồn & giả định''!$B$16)/1000000),0))'
		$detail.Range('I' + $excelRow).Value2 = [double]$item['Output']
		$detail.Range('J' + $excelRow).Formula = '=G' + $excelRow + '+I' + $excelRow
		$detail.Range('L' + $excelRow).Formula = '=N' + $excelRow + '*''Nguồn & giả định''!$B$12/1000'
		if ($deepIndex -eq 9) {
			$detail.Range('M' + $excelRow).Formula = '=IF(''Nguồn & giả định''!$B$20>=10000,L' + $excelRow + ',MAX(0,(''Nguồn & giả định''!$B$20+N' + $excelRow + '-10000)*''Nguồn & giả định''!$B$12/1000))'
			$detail.Range('O' + $excelRow).Value2 = 'Workers AI trực tiếp; ngày 26/11 đã vượt hạn mức trước lượt này'
		} else {
			$detail.Range('M' + $excelRow).Formula = '=IF(''Nguồn & giả định''!$B$19<=10000,0,L' + $excelRow + ')'
			$detail.Range('O' + $excelRow).Value2 = 'Workers AI trực tiếp; nằm trong hạn mức miễn phí ngày 27/11'
		}
		$detail.Range('N' + $excelRow).Value2 = [double]$item['Neurons']
		$excelRow += 1
		$sequence += 1
		$deepIndex += 1
	}

	$sources.Range('A1:E1').Merge()
	$sources.Range('A1').Value2 = 'NGUỒN DỮ LIỆU & GIẢ ĐỊNH'
	$sources.Range('A2:E2').Merge()
	$sources.Range('A2').Value2 = 'Thời điểm lập báo cáo: 27/11/2026 | Tất cả giá trị tiền tệ là USD'
	$sources.Range('A4:C4').Merge()
	$sources.Range('A4').Value2 = 'BẢNG GIÁ DÙNG TRONG CÔNG THỨC'
	$rates = @(
		@('GPT-4o mini input / 1M token',0.15,'OpenAI model pricing',5),
		@('GPT-4o mini cached input / 1M token',0.075,'OpenAI model pricing',6),
		@('GPT-4o mini output / 1M token',0.60,'OpenAI model pricing',7),
		@('DeepSeek input / 1M token',0.30,'Cloudflare model pricing',9),
		@('DeepSeek cached input / 1M token',0.006,'Cloudflare model pricing',10),
		@('DeepSeek output / 1M token',1.20,'Cloudflare model pricing',11),
		@('Workers AI / 1.000 neurons',0.011,'Cloudflare Workers AI pricing',12),
		@('Hạn mức miễn phí / ngày UTC (neurons)',10000,'Cloudflare Workers AI pricing',13),
		@('DeepSeek input neurons / 1M token',27273,'Cloudflare Workers AI pricing',15),
		@('DeepSeek cached input neurons / 1M token',545,'Cloudflare Workers AI pricing',16),
		@('DeepSeek output neurons / 1M token',109091,'Cloudflare Workers AI pricing',17),
		@('Tổng neurons ngày 27/11',2723.869186401367,'Cloudflare AccountAiInferenceAdaptive',19),
		@('Tổng neurons ngày 26/11 trước lượt cuối trong mẫu',10317.50703835493,'Cloudflare AccountAiInferenceAdaptive',20)
	)
	foreach ($rate in $rates) {
		$rateRow = [int]$rate[3]
		$sources.Range('A' + $rateRow).Value2 = [string]$rate[0]
		$sources.Range('B' + $rateRow).Value2 = [double]$rate[1]
		$sources.Range('C' + $rateRow).Value2 = [string]$rate[2]
	}
	$sources.Range('D4:E4').Merge()
	$sources.Range('D4').Value2 = 'NGUỒN THAM CHIẾU'
	$sources.Range('D5:E5').Value2 = @('Nguồn','URL / mô tả')
	$references = @(
		@('OpenAI GPT-4o mini','https://developers.openai.com/api/docs/models/gpt-4o-mini',6),
		@('Cloudflare DeepSeek V4.1 Flash 1017','https://developers.cloudflare.com/workers-ai/models/deepseek-v4.1-flash-1017/',7),
		@('Cloudflare Workers AI pricing','https://developers.cloudflare.com/workers-ai/platform/pricing/',8),
		@('Cloudflare AI Gateway cost notes','https://developers.cloudflare.com/ai-gateway/observability/costs/',9),
		@('Cloudflare AI Gateway logging','https://developers.cloudflare.com/ai-gateway/observability/logging/',10),
		@('Cloudflare GraphQL Analytics API','AccountAiInferenceAdaptive dataset, account 76e5507eb0c770754d457d575a1978cd',11)
	)
	foreach ($reference in $references) {
		$referenceRow = [int]$reference[2]
		$sources.Range('D' + $referenceRow).Value2 = [string]$reference[0]
		$sources.Range('E' + $referenceRow).Value2 = [string]$reference[1]
		if ($reference[1].StartsWith('https://')) {
			[void]$sources.Hyperlinks.Add($sources.Range('E' + $referenceRow), [string]$reference[1])
		}
	}
	$sources.Range('A22:E22').Merge()
	$sources.Range('A22').Value2 = 'PHƯƠNG PHÁP'
	$sources.Range('A23:E23').Merge()
	$sources.Range('A23').Value2 = 'GPT: 10 model request chatbot gần nhất từ AI Gateway default; chi phí chính tính lại bằng bảng giá OpenAI. DeepSeek: 10 inference gần nhất từ AccountAiInferenceAdaptive; gross = neurons × 0,011/1.000.'
	$sources.Range('A24:E24').Merge()
	$sources.Range('A24').Value2 = 'Cached input DeepSeek suy ra từ neurons: neurons = fresh input × 27.273/1M + cached input × 545/1M + output × 109.091/1M; kết quả làm tròn về token gần nhất.'
	$sources.Range('A25:E25').Merge()
	$sources.Range('A25').Value2 = 'Ước tính billed DeepSeek áp dụng hạn mức 10.000 neurons/ngày UTC trên toàn tài khoản. Đây là phép phân bổ ước tính; hóa đơn Cloudflare cuối kỳ là nguồn quyết toán.'

	foreach ($sheet in @($summary, $detail, $sources)) {
		$sheet.Range('A1', $sheet.Cells.Item(1, $sheet.UsedRange.Columns.Count)).Interior.Color = 4417024
		$sheet.Range('A1').Font.Color = 16777215
		$sheet.Range('A1').Font.Bold = $true
		$sheet.Range('A1').Font.Size = 14
		$sheet.Rows.Item(1).RowHeight = 28
		$sheet.Range('A2').Font.Italic = $true
		$sheet.Range('A2').Font.Color = 6710886
		$sheet.UsedRange.VerticalAlignment = -4108
		$sheet.UsedRange.WrapText = $true
	}

	foreach ($range in @($summary.Range('A6:M6'), $summary.Range('A14:M14'), $detail.Range('A6:O6'), $sources.Range('A4:C4'), $sources.Range('D4:E4'), $sources.Range('A22:E22'))) {
		$range.Interior.Color = 15461355
		$range.Font.Color = 4417024
		$range.Font.Bold = $true
	}
	foreach ($range in @($summary.Range('A7:M7'), $detail.Range('A7:O7'), $sources.Range('D5:E5'))) {
		$range.Interior.Color = 4417024
		$range.Font.Color = 16777215
		$range.Font.Bold = $true
		$range.HorizontalAlignment = -4108
	}
	foreach ($range in @($summary.Range('A4:M4'), $summary.Range('A12:M12'), $detail.Range('A4:O4'), $sources.Range('A23:E25'))) {
		$range.Interior.Color = 13434879
	}
	$summary.Range('A10:M10').Interior.Color = 15461355
	$summary.Range('A10:M10').Font.Bold = $true
	$summary.Range('A15:A17').Font.Bold = $true

	$summary.Range('A7:M10').Borders.LineStyle = 1
	$detail.Range('A7:O27').Borders.LineStyle = 1
	$sources.Range('A5:C20').Borders.LineStyle = 1
	$sources.Range('D5:E11').Borders.LineStyle = 1
	$summary.Range('C8:I10').NumberFormatLocal = '#.##0'
	$summary.Range('J8:M10').NumberFormatLocal = '0,000000'
	$detail.Range('B8:B27').NumberFormat = 'dd/mm/yyyy hh:mm:ss'
	$detail.Range('G8:J27').NumberFormatLocal = '#.##0'
	$detail.Range('K8:M27').NumberFormatLocal = '0,000000'
	$detail.Range('N8:N27').NumberFormatLocal = '0,000'
	$sources.Range('B5:B12').NumberFormatLocal = '0,000000'
	$sources.Range('B13:B20').NumberFormatLocal = '#.##0,000'

	$summary.Columns.Item('A').ColumnWidth = 43
	$summary.Columns.Item('B').ColumnWidth = 42
	$summary.Range('C:M').ColumnWidth = 15
	$summary.Rows.Item(4).RowHeight = 44
	$summary.Rows.Item(7).RowHeight = 36
	$summary.Rows.Item(12).RowHeight = 48
	$summary.Rows.Item(15).RowHeight = 28
	$summary.Rows.Item(16).RowHeight = 42
	$summary.Rows.Item(17).RowHeight = 36

	$detail.Columns.Item('A').ColumnWidth = 7
	$detail.Columns.Item('B').ColumnWidth = 22
	$detail.Columns.Item('C').ColumnWidth = 46
	$detail.Columns.Item('D').ColumnWidth = 14
	$detail.Columns.Item('E').ColumnWidth = 54
	$detail.Columns.Item('F').ColumnWidth = 12
	$detail.Range('G:J').ColumnWidth = 14
	$detail.Range('K:M').ColumnWidth = 22
	$detail.Columns.Item('N').ColumnWidth = 15
	$detail.Columns.Item('O').ColumnWidth = 48
	$detail.Rows.Item(4).RowHeight = 38
	$detail.Rows.Item(7).RowHeight = 44
	$detail.Range('A8:O27').RowHeight = 28
	$detail.Columns.Item('E').ShrinkToFit = $true

	$sources.Columns.Item('A').ColumnWidth = 48
	$sources.Columns.Item('B').ColumnWidth = 20
	$sources.Columns.Item('C').ColumnWidth = 34
	$sources.Columns.Item('D').ColumnWidth = 36
	$sources.Columns.Item('E').ColumnWidth = 92
	$sources.Rows.Item(23).RowHeight = 42
	$sources.Rows.Item(24).RowHeight = 42
	$sources.Rows.Item(25).RowHeight = 42

	$summary.Activate()
	$excel.ActiveWindow.SplitRow = 7
	$excel.ActiveWindow.FreezePanes = $true
	$detail.Activate()
	$excel.ActiveWindow.SplitRow = 7
	$excel.ActiveWindow.FreezePanes = $true
	$sources.Activate()
	$excel.ActiveWindow.SplitRow = 5
	$excel.ActiveWindow.FreezePanes = $true

	$summary.PageSetup.Orientation = 2
	$detail.PageSetup.Orientation = 2
	$sources.PageSetup.Orientation = 2
	foreach ($sheet in @($summary, $detail, $sources)) {
		$sheet.PageSetup.Zoom = $false
		$sheet.PageSetup.FitToPagesWide = 1
	}

	$excel.Calculation = -4105
	$excel.CalculateFullRebuild()

	if (Test-Path $xlsxPath) {
		Remove-Item -LiteralPath $xlsxPath -Force
	}
	$summary.Activate()
	$workbook.SaveAs($xlsxPath, 51)

	foreach ($sheet in @($summary, $detail, $sources)) {
		$sheet.Activate()
		$range = $sheet.UsedRange
		$range.CopyPicture(1, 2)
		$chartObject = $sheet.ChartObjects().Add(0, 0, [math]::Min(3000, $range.Width), [math]::Min(3000, $range.Height))
		$chartObject.Chart.Paste()
		$previewName = switch ($sheet.Name) {
			'Tổng hợp' { 'tong-hop.png' }
			'Chi tiết' { 'chi-tiet.png' }
			default { 'nguon-gia-dinh.png' }
		}
		[void]$chartObject.Chart.Export((Join-Path $previewDir $previewName), 'PNG')
		$chartObject.Delete()
	}

	$workbook.Save()
	$workbook.Close($true)
	[System.Runtime.InteropServices.Marshal]::ReleaseComObject($workbook) | Out-Null
	$workbook = $null

	$checkBook = $excel.Workbooks.Open($xlsxPath, 0, $false)
	$excel.CalculateFullRebuild()
	$formulaErrors = @()
	foreach ($sheet in $checkBook.Worksheets) {
		try {
			$errorCells = $sheet.UsedRange.SpecialCells(-4123, 16)
			if ($errorCells) {
				$formulaErrors += $sheet.Name + ':' + $errorCells.Address()
			}
		} catch {
			# Không có ô công thức lỗi.
		}
	}
	$summaryCheck = $checkBook.Worksheets.Item('Tổng hợp')
	$verification = [ordered]@{
		gptRequests = $summaryCheck.Range('C8').Value2
		deepRequests = $summaryCheck.Range('C9').Value2
		gptGross = $summaryCheck.Range('K8').Value2
		deepGross = $summaryCheck.Range('K9').Value2
		deepBilled = $summaryCheck.Range('L9').Value2
		totalGross = $summaryCheck.Range('K10').Value2
		formulaErrors = $formulaErrors
	}
	$checkBook.Save()
	$checkBook.Close($true)
	[System.Runtime.InteropServices.Marshal]::ReleaseComObject($checkBook) | Out-Null

	[ordered]@{
		path = $xlsxPath
		size = (Get-Item -LiteralPath $xlsxPath).Length
		previews = @(
			(Join-Path $previewDir 'tong-hop.png'),
			(Join-Path $previewDir 'chi-tiet.png'),
			(Join-Path $previewDir 'nguon-gia-dinh.png')
		)
		verification = $verification
	} | ConvertTo-Json -Depth 6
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
