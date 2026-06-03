$apiKey = "freellmapi-dc9a50bf0de00674ca1deaf2175f578b639ea597409cdb15"

$longContent = Get-Content -Path ./long-content.txt -Raw -Encoding UTF8

$body = @{
    model = "auto"
    messages = @(
        @{
            role = "system"
            content = "You are a helpful assistant that summarizes text and extracts key points in Chinese. Keep your summary concise but comprehensive."
        },
        @{
            role = "user"
            content = $longContent
        }
    )
    max_tokens = 800
}

$jsonBody = $body | ConvertTo-Json -Depth 10 -Compress

Write-Host "Request body length: $($jsonBody.Length) characters" -ForegroundColor Cyan
Write-Host "Estimated tokens: ~$([Math]::Ceiling($jsonBody.Length / 4))" -ForegroundColor Cyan

$response = Invoke-WebRequest -Uri http://localhost:3001/v1/chat/completions -Method POST -ContentType 'application/json; charset=utf-8' -Headers @{ Authorization = "Bearer $apiKey" } -Body ([System.Text.Encoding]::UTF8.GetBytes($jsonBody))

$jsonResponse = $response.Content | ConvertFrom-Json

Write-Host "`n=== Response ===" -ForegroundColor Green
Write-Host "Model: $($jsonResponse.model)" -ForegroundColor Yellow
Write-Host "Finish Reason: $($jsonResponse.choices[0].finish_reason)" -ForegroundColor Yellow
Write-Host "Prompt Tokens: $($jsonResponse.usage.prompt_tokens)" -ForegroundColor Cyan
Write-Host "Completion Tokens: $($jsonResponse.usage.completion_tokens)" -ForegroundColor Cyan
Write-Host "Total Tokens: $($jsonResponse.usage.total_tokens)" -ForegroundColor Cyan
Write-Host "Routed Via: $($jsonResponse._routed_via.platform)/$($jsonResponse._routed_via.model)" -ForegroundColor Magenta

Write-Host "`n=== Summary Content ===" -ForegroundColor Green
$jsonResponse.choices[0].message.content