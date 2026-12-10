#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const APIFY_BASE = "https://api.apify.com/v2";

const ACTOR_TOOLS = [
  {
    "name": "search_uk_tenders",
    "actor": "kdata-works~uk-government-tenders-scraper-find-a-tender-contracts",
    "description": "Search UK government procurement notices from Find a Tender and Contracts Finder by keyword, CPV prefix, minimum value, stage and recency.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sources": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Which portals: findATender and/or contractsFinder."
        },
        "stages": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Notice stages: planning, tender, award."
        },
        "keywords": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Keep notices whose title, description or buyer contains any of these."
        },
        "cpvPrefixes": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "CPV prefixes, e.g. 45 (construction), 712 (architecture), 72 (IT)."
        },
        "minValue": {
          "type": "integer",
          "description": "Skip notices below this value."
        },
        "lastDays": {
          "type": "integer",
          "default": 7,
          "description": "Lookback window in days (used when publishedFrom is not set)."
        },
        "publishedFrom": {
          "type": "string",
          "description": "YYYY-MM-DD (overrides lastDays)."
        },
        "maxItems": {
          "type": "integer",
          "default": 50,
          "description": "Stop after this many results in total (you pay per result)."
        }
      }
    }
  },
  {
    "name": "search_eu_ted_tenders",
    "actor": "kdata-works~eu-tenders-ted-scraper",
    "description": "Search EU public procurement notices from TED (Tenders Electronic Daily) by keywords, 3-letter country codes, CPV codes, notice type and date range.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "keywords": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Full-text search (any of these words or phrases)."
        },
        "countries": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "ISO 3-letter codes, e.g. FRA, DEU, ITA, ESP, POL."
        },
        "cpvCodes": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Exact CPV codes, e.g. 71000000 (architecture & engineering), 45000000 (construction)."
        },
        "noticeTypes": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "e.g. cn-standard (contract notice), can-standard (award), pin-only."
        },
        "lastDays": {
          "type": "integer",
          "default": 7,
          "description": "Lookback window in days (used when publishedFrom is not set)."
        },
        "publishedFrom": {
          "type": "string",
          "description": "YYYY-MM-DD (overrides lastDays)."
        },
        "publishedTo": {
          "type": "string",
          "description": "YYYY-MM-DD."
        },
        "activeOnly": {
          "type": "boolean",
          "default": false,
          "description": "Skip notices whose deadline has passed."
        },
        "preferredLanguages": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Order for titles/descriptions, 3-letter codes (eng, fra, deu...)."
        },
        "expertQuery": {
          "type": "string",
          "description": "Raw TED expert query. Overrides the fields above."
        },
        "maxItems": {
          "type": "integer",
          "default": 50,
          "description": "Stop after this many results in total (you pay per result)."
        }
      }
    }
  },
  {
    "name": "search_study_scholarships_grants",
    "actor": "kdata-works~study-abroad-scholarships-daad-erasmus-mundus",
    "description": "Search structured study-abroad scholarships and grants from the DAAD database and Erasmus Mundus catalog by subject, origin country, status, purpose and open deadlines.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "sources": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "daad and/or erasmus_mundus."
        },
        "originCountries": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Country you apply from, as named by DAAD, e.g. India, Egypt, Korea."
        },
        "statuses": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Undergraduates, Graduates, Doctoral candidates, Postdoctoral researchers, Faculty."
        },
        "subjects": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "e.g. Engineering, Mathematics, Law, Human Medicine, Art."
        },
        "purposes": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Study, Research, Language Course, Internship, Teaching."
        },
        "keywords": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Any keyword in the programme name, e.g. master, artificial intelligence."
        },
        "daadOnly": {
          "type": "boolean",
          "default": false,
          "description": "Leave out programmes of other organisations listed in the DAAD database."
        },
        "onlyOpenDeadlines": {
          "type": "boolean",
          "default": false,
          "description": "Keep only DAAD programmes with a deadline on or after today."
        },
        "includeDetails": {
          "type": "boolean",
          "default": false,
          "description": "Open each DAAD programme page for objective, eligibility, duration and value."
        },
        "onlyNew": {
          "type": "boolean",
          "default": false,
          "description": "Output only programmes not seen in earlier runs."
        },
        "trackChanges": {
          "type": "boolean",
          "default": true,
          "description": "Adds changeType new / existing to every row."
        },
        "maxItems": {
          "type": "integer",
          "default": 50,
          "description": "Stop after this many rows (you pay per row)."
        }
      }
    }
  }
];

const TOOL_MAP = new Map(ACTOR_TOOLS.map((t) => [t.name, t]));

const server = new Server(
  {
    name: "public-tenders-mcp-server",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "list_tender_sources",
        description:
          "List all public tender & scholarship sources exposed by this server, pricing model ($5/mo Apify free tier included), and setup instructions.",
        inputSchema: { type: "object", properties: {} },
      },
      ...ACTOR_TOOLS.map(({ name, description, inputSchema }) => ({
        name,
        description,
        inputSchema,
      })),
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  if (name === "list_tender_sources") {
    const catalog = ACTOR_TOOLS.map((t) => ({
      tool: t.name,
      actor: t.actor.replace("~", "/"),
      storeUrl: `https://apify.com/${t.actor.replace("~", "/")}`,
      description: t.description,
    }));
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              provider: "kdata-works",
              storefront: "https://apify.com/kdata-works",
              freeTier: "Apify includes $5/month free platform credit (thousands of pay-per-result records).",
              requiresEnv: "APIFY_TOKEN (get one free at https://console.apify.com/settings/integrations)",
              tools: catalog,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  const def = TOOL_MAP.get(name);
  if (!def) {
    return {
      isError: true,
      content: [{ type: "text", text: `Unknown tool: ${name}` }],
    };
  }

  const token = process.env.APIFY_TOKEN;
  if (!token) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text:
            `Missing APIFY_TOKEN environment variable.\n` +
            `1. Get a free API token ($5/mo free credit) at https://console.apify.com/settings/integrations\n` +
            `2. Set APIFY_TOKEN in your MCP client config.\n` +
            `Actor page: https://apify.com/${def.actor.replace("~", "/")}`,
        },
      ],
    };
  }

  const endpoint = `${APIFY_BASE}/acts/${def.actor}/run-sync-get-dataset-items?format=json&clean=true`;
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(120000),
    });

    const text = await res.text();
    if (!res.ok) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Apify API error (${res.status}): ${text.slice(0, 1000)}`,
          },
        ],
      };
    }

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }

    const summary = Array.isArray(parsed)
      ? { count: parsed.length, items: parsed.slice(0, 100) }
      : parsed;

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(summary, null, 2),
        },
      ],
    };
  } catch (err) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Request failed for ${def.actor}: ${err instanceof Error ? err.message : String(err)}`,
        },
      ],
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal MCP server error:", err);
  process.exit(1);
});
