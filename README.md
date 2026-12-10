# public-tenders-mcp-server

An open-source **Model Context Protocol (MCP)** server that gives AI coding and research agents (Claude Desktop, Claude Code, Cursor, Windsurf, Antigravity) direct access to **3 live tools** powered by [kdata-works on Apify](https://apify.com/kdata-works).

MCP server for UK Find a Tender / Contracts Finder, EU TED public procurement notices, and DAAD / Erasmus Mundus scholarships via Apify.

> **No logins, no proxy wrangling, pay-per-result only.** Apify's free tier includes **$5/month in free credits**: enough for thousands of records out of the box.

## Included MCP Tools

| MCP Tool | Apify Actor | What It Does |
|---|---|---|
| `search_uk_tenders` | `kdata-works/uk-government-tenders-scraper-find-a-tender-contracts` | Search UK government procurement notices from Find a Tender and Contracts Finder by keyword, CPV prefix, minimum value, stage and recency. |
| `search_eu_ted_tenders` | `kdata-works/eu-tenders-ted-scraper` | Search EU public procurement notices from TED (Tenders Electronic Daily) by keywords, 3-letter country codes, CPV codes, notice type and date range. |
| `search_study_scholarships_grants` | `kdata-works/study-abroad-scholarships-daad-erasmus-mundus` | Search structured study-abroad scholarships and grants from the DAAD database and Erasmus Mundus catalog by subject, origin country, status, purpose and open deadlines. |
| `list_tender_sources` | n/a | Lists all tools, Actor store URLs and setup instructions (no token required). |

## Quick Start

### 1. Get a free Apify API token
Sign up or log in at [Apify Console → Integrations](https://console.apify.com/settings/integrations) (**$5/month free credit included**).

### 2. Add to Claude Desktop / Cursor / Claude Code

```json
{
  "mcpServers": {
    "public-tenders": {
      "command": "npx",
      "args": ["-y", "github:Minjuuuun/public-tenders-mcp-server"],
      "env": {
        "APIFY_TOKEN": "YOUR_APIFY_TOKEN"
      }
    }
  }
}
```

Or run locally:

```bash
git clone https://github.com/Minjuuuun/public-tenders-mcp-server.git
cd public-tenders-mcp-server
npm install
APIFY_TOKEN=your_token npm start
```

### Alternative: Zero-install Remote MCP via Apify

```json
{
  "mcpServers": {
    "public-tenders-remote": {
      "url": "https://mcp.apify.com?actors=kdata-works/uk-government-tenders-scraper-find-a-tender-contracts,kdata-works/eu-tenders-ted-scraper,kdata-works/study-abroad-scholarships-daad-erasmus-mundus",
      "headers": {
        "Authorization": "Bearer ${APIFY_TOKEN}"
      }
    }
  }
}
```

## Glama MCP Server Listing

Browse tools, check quality scores, and test this server online via [Glama MCP Directory](https://glama.ai/mcp/servers) and [MCP Inspector](https://glama.ai/mcp/inspector).

<a href="https://glama.ai/mcp/servers/@Minjuuuun/public-tenders-mcp-server">
  <img width="380" height="200" src="https://glama.ai/mcp/servers/@Minjuuuun/public-tenders-mcp-server/badge" alt="public-tenders-mcp-server MCP server" />
</a>

## Related Free & Pro Developer Resources
- Free MIT Claude Code Guard Hooks & Skills: [Minjuuuun/claude-code-starter-kit](https://github.com/Minjuuuun/claude-code-starter-kit)
- Free Zip Download ($0+): [Claude Code Starter Sampler on Gumroad](https://kdataworks.gumroad.com/l/ijjug)
- Full Apify Storefront: [apify.com/kdata-works](https://apify.com/kdata-works)

## License
MIT
