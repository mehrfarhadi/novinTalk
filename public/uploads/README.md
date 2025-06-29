# Upload Directory Structure

This directory contains uploaded files organized by category:

## Directories

- `devices/` - Images for laser devices
- `device-types/` - Icons and images for device types
- `galleries/` - Gallery images organized by gallery ID

## File Naming Convention

Files are automatically named using the format: `{timestamp}-{randomString}.{extension}`

Example: `1730123456789-abc123def456.jpg`

## File Types Supported

- Images: JPEG, PNG, GIF, WebP
- Icons: SVG (for device types)

## File Size Limit

Maximum file size: 5MB

## API Endpoints

- `POST /api/upload` - Upload a new file
- `DELETE /api/upload?url={fileUrl}` - Delete an existing file

## Database Storage

File paths are stored in the database as relative URLs (e.g., `/uploads/devices/1730123456789-abc123def456.jpg`)

## Automatic Cleanup

- Old files are automatically deleted when replaced with new uploads
- Files are deleted when the associated record is removed 