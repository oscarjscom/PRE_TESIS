#!/usr/bin/env bash
# Prueba manual de registro, login, JWT y rutas protegidas.
# Requiere que la API esté corriendo: npm run dev (dentro de fixmycity-app/api)
set -euo pipefail
BASE_URL="${BASE_URL:-http://localhost:4000}"
EMAIL="test-$(date +%s)@example.com"

echo "== Health =="
curl -s "$BASE_URL/health"; echo

echo "== Registro =="
curl -s -X POST "$BASE_URL/api/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test User\",\"phone\":\"+51999999999\",\"email\":\"$EMAIL\",\"password\":\"clave123\",\"role\":\"usuario\"}"
echo

echo "== Login =="
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"clave123\"}")
echo "$LOGIN_RESPONSE"
TOKEN=$(echo "$LOGIN_RESPONSE" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')

if [ -z "$TOKEN" ]; then
  echo "No se obtuvo token, deteniendo prueba."
  exit 1
fi

echo "== Ruta protegida SIN token (debe dar 401) =="
curl -s -o /dev/null -w "status=%{http_code}\n" -X POST "$BASE_URL/api/reports" \
  -H "Content-Type: application/json" -d '{}'

echo "== Ruta protegida CON token invalido (debe dar 401) =="
curl -s -o /dev/null -w "status=%{http_code}\n" -X POST "$BASE_URL/api/reports" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token-invalido" \
  -d '{}'

echo "== Ruta protegida CON token valido =="
curl -s -X POST "$BASE_URL/api/reports" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"category":"Bache","address":"Av. Independencia 1250","description":"Bache profundo"}'
echo
