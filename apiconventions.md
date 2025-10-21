# api conventions

## Naming Standards
- Format: `/api/v1/resources`
- Use plural nouns
- Use kebab-case for multi-word resources



## Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `404` - Not Found
- `500` - Server Error

## Pagination

- Format: `?page=1&limit=10`


## Error Format
```json
{
  "error": {
    "code": "error 500",
    "message": "error description",
    "details": []
  }
}
```