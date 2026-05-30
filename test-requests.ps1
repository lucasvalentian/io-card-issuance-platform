$headers = @{
    "Content-Type" = "application/json"
}

Write-Host "========== CASO 1: EMISION EXITOSA =========="
$body1 = @{
    customer = @{
        documentType = "DNI"
        documentNumber = "72000001"
        fullName = "Juan Perez"
        age = 25
        email = "juan@example.com"
    }
    product = @{
        type = "VISA"
        currency = "PEN"
    }
} | ConvertTo-Json -Depth 10

try {
    $res1 = Invoke-RestMethod -Uri "http://localhost:3001/cards/issue" -Method Post -Headers $headers -Body $body1
    Write-Host "Response:"
    $res1 | ConvertTo-Json
} catch {
    Write-Host "Error: $_"
}

Write-Host ""
Write-Host "========== CASO 2: FALLO FORZADO (REINTENTOS Y DLQ) =========="
$body2 = @{
    customer = @{
        documentType = "DNI"
        documentNumber = "72000002"
        fullName = "Maria Lopez"
        age = 30
        email = "maria@example.com"
    }
    product = @{
        type = "VISA"
        currency = "USD"
    }
    forceError = $true
} | ConvertTo-Json -Depth 10

try {
    $res2 = Invoke-RestMethod -Uri "http://localhost:3001/cards/issue" -Method Post -Headers $headers -Body $body2
    Write-Host "Response:"
    $res2 | ConvertTo-Json
} catch {
    Write-Host "Error: $_"
}

Write-Host ""
Write-Host "========== CASO 3: REGLA DE UNICIDAD (CONFLICT 409) =========="
try {
    # Intentar enviar el mismo del Caso 1
    $res3 = Invoke-RestMethod -Uri "http://localhost:3001/cards/issue" -Method Post -Headers $headers -Body $body1
    Write-Host "Response:"
    $res3 | ConvertTo-Json
} catch {
    Write-Host "Error esperado: $_"
}
