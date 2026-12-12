-- Run once against an existing MCP Mall database to allow multiple image URLs.
USE mcp_mall;

ALTER TABLE tenants MODIFY cover_url TEXT NULL;
ALTER TABLE promotions MODIFY banner_url TEXT NULL;
ALTER TABLE events MODIFY banner_url TEXT NULL;
