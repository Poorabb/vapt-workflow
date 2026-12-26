// Complete Web Application VAPT Workflow Tree Data
// Based on OWASP Testing Framework, PortSwigger's Workflow, and professional PT reports.

window.VAPT_TREE_DATA = {
  id: "vapt",
  label: "VAPT",
  subtitle: "Web Application Vulnerability Assessment & Penetration Testing",
  meta: {
    summary:
      "End-to-end web application VAPT workflow modeled on the OWASP Testing Framework, PortSwigger's workflow, and professional penetration-testing reports. Click any node to expand its branch and cycle its text color: Yellow (Testing), Green (Tested), Red (Vulnerability found).",
    references: [
      {
        label: "PortSwigger — Reissuing HTTP Requests with Burp Repeater",
        url: "https://portswigger.net/burp/documentation/desktop/getting-started/reissuing-http-requests"
      },
      {
        label: "OWASP Web Security Testing Guide (WSTG)",
        url: "https://owasp.org/www-project-web-security-testing-guide/"
      }
    ]
  },
  children: [
    {
      id: "recon-pre",
      label: "Reconnaissance & Pre-engagement",
      subtitle: "Pre-engagement rules & Stage 2: Discover what exists",
      meta: {
        summary:
          "Establish engagement logistics, test accounts, rate limits, and reporting expectations, then discover the application's structure, technologies, subdomains, APIs, and exposed resources before attempting exploitation.",
        output: "Pre-engagement sign-off and an initial attack surface inventory."
      },
      children: [
        {
          id: "pre-engagement",
          label: "Pre-engagement Setup",
          meta: {
            summary:
              "Confirm operational rules, communication channels, and safety guardrails before opening Burp Suite."
          },
          children: [
            { id: "pre-allowed", label: "Establish what you can test" },
            { id: "pre-prohibited", label: "Confirm prohibited actions" },
            { id: "pre-accounts", label: "Obtain authorized test accounts" },
            { id: "pre-ratelimits", label: "Confirm rate limits & throttling rules" },
            { id: "pre-reporting-exp", label: "Align on reporting expectations & format" }
          ]
        },
        {
          id: "recon-tech",
          label: "A. Technology Fingerprinting",
          meta: {
            summary:
              "Identify the stack and edge infrastructure to guide later testing and payload selection. Expand each category and mark what you discover."
          },
          children: [
            {
              id: "tech-server",
              label: "Web Server",
              children: [
                { id: "srv-nginx", label: "Nginx" },
                { id: "srv-apache", label: "Apache" },
                { id: "srv-iis", label: "Microsoft IIS" },
                { id: "srv-caddy", label: "Caddy" },
                { id: "srv-litespeed", label: "LiteSpeed" },
                { id: "srv-tomcat", label: "Apache Tomcat" },
                { id: "srv-openresty", label: "OpenResty" },
                { id: "srv-other", label: "Other" }
              ]
            },
            {
              id: "tech-backend",
              label: "Backend",
              children: [
                { id: "be-php", label: "PHP" },
                { id: "be-python", label: "Python" },
                { id: "be-node", label: "Node.js" },
                { id: "be-java", label: "Java" },
                { id: "be-dotnet", label: ".NET / C#" },
                { id: "be-ruby", label: "Ruby" },
                { id: "be-go", label: "Go" },
                { id: "be-rust", label: "Rust" },
                { id: "be-other", label: "Other" }
              ]
            },
            {
              id: "tech-frontend",
              label: "Frontend",
              children: [
                { id: "fe-react", label: "React" },
                { id: "fe-angular", label: "Angular" },
                { id: "fe-vue", label: "Vue" },
                { id: "fe-nextjs", label: "Next.js" },
                { id: "fe-nuxt", label: "Nuxt" },
                { id: "fe-svelte", label: "Svelte" },
                { id: "fe-jquery", label: "jQuery" },
                { id: "fe-vanilla", label: "Vanilla HTML/JS" },
                { id: "fe-other", label: "Other" }
              ]
            },
            {
              id: "tech-cms",
              label: "CMS or Framework",
              children: [
                { id: "cms-wp", label: "WordPress" },
                { id: "cms-drupal", label: "Drupal" },
                { id: "cms-joomla", label: "Joomla" },
                { id: "cms-magento", label: "Magento" },
                { id: "cms-shopify", label: "Shopify" },
                { id: "fw-django", label: "Django" },
                { id: "fw-flask", label: "Flask" },
                { id: "fw-fastapi", label: "FastAPI" },
                { id: "fw-express", label: "Express" },
                { id: "fw-nestjs", label: "NestJS" },
                { id: "fw-spring", label: "Spring Boot" },
                { id: "fw-laravel", label: "Laravel" },
                { id: "fw-rails", label: "Ruby on Rails" },
                { id: "fw-aspnet", label: "ASP.NET Core" },
                { id: "fw-other", label: "Other" }
              ]
            },
            {
              id: "tech-cdn-waf",
              label: "CDN, WAF & Infrastructure",
              children: [
                { id: "inf-cf", label: "Cloudflare" },
                { id: "inf-cloudfront", label: "AWS CloudFront" },
                { id: "inf-akamai", label: "Akamai" },
                { id: "inf-fastly", label: "Fastly" },
                { id: "inf-awswaf", label: "AWS WAF" },
                { id: "inf-modsec", label: "ModSecurity" },
                { id: "inf-imperva", label: "Imperva / Incapsula" },
                { id: "inf-lb", label: "Load Balancer / Reverse Proxy" },
                { id: "inf-other", label: "Other" }
              ]
            },
            {
              id: "tech-tools",
              label: "Tools",
              children: [
                { id: "tool-wappalyzer", label: "Wappalyzer" },
                { id: "tool-whatweb", label: "WhatWeb" },
                { id: "tool-devtools", label: "Browser DevTools" },
                { id: "tool-burp-fp", label: "Burp Suite" }
              ]
            }
          ]
        },
        {
          id: "recon-surface",
          label: "B. Discover Attack Surface",
          meta: {
            summary:
              "Map exposed assets around the authorized target. For a single web app VAPT assignment, focus on the authorized application and its associated assets rather than internet-wide recon."
          },
          children: [
            { id: "surf-subdomains", label: "Subdomains" },
            { id: "surf-auth", label: "Login & registration pages" },
            { id: "surf-api", label: "API endpoints" },
            { id: "surf-admin", label: "Admin panels" },
            { id: "surf-exposed", label: "Publicly exposed files" },
            { id: "surf-js", label: "JavaScript files containing API routes" },
            { id: "surf-forgotten", label: "Forgotten or undocumented functionality" },
            {
              id: "surf-tools",
              label: "Tools",
              children: [
                { id: "tool-subfinder", label: "Subfinder" },
                { id: "tool-httpx", label: "httpx" },
                { id: "tool-katana", label: "Katana" },
                { id: "tool-ffuf", label: "ffuf" },
                { id: "tool-burp-disc", label: "Burp Suite" }
              ]
            }
          ]
        },
        {
          id: "recon-inspect",
          label: "C. Inspect Standard Discovery Leads",
          meta: {
            summary:
              "Check standard web metadata and API-documentation locations on the target. These are investigation leads, not guaranteed accessible resources."
          },
          children: [
            { id: "lead-robots", label: "Robots directives file" },
            { id: "lead-sitemap", label: "XML sitemap" },
            { id: "lead-wellknown", label: "Well-known metadata directory" },
            { id: "lead-api-docs", label: "Exposed API documentation / schema" }
          ]
        },
        {
          id: "recon-output",
          label: "Output: Initial Attack Surface Inventory",
          meta: {
            summary:
              "Consolidate discovered hosts, tech stack, endpoints, and leads into an initial inventory for application mapping."
          }
        }
      ]
    },
    {
      id: "scope-def",
      label: "Scope Definition",
      subtitle: "Stage 1: Establish the rules before testing",
      meta: {
        summary:
          "Before opening Burp Suite, establish explicit authorization and testing boundaries. Especially critical in bug bounty programs — never assume a company's entire infrastructure is in scope just because its main website is listed.",
        output: "A written scope document and a list of authorized targets."
      },
      children: [
        {
          id: "scope-questions",
          label: "Key Scope Questions",
          meta: {
            summary: "Confirm each boundary explicitly before starting active testing."
          },
          children: [
            { id: "scope-domains", label: "Which domains & subdomains are in scope?" },
            { id: "scope-apis", label: "Are APIs included?" },
            { id: "scope-create-acct", label: "Can you create accounts?" },
            { id: "scope-multi-acct", label: "Are multiple user accounts provided?" },
            { id: "scope-prod", label: "Is production testing allowed?" },
            { id: "scope-scanners", label: "Are automated scanners permitted?" },
            { id: "scope-destructive", label: "Are destructive tests, DoS & social engineering prohibited?" }
          ]
        },
        {
          id: "scope-guardrails",
          label: "Bug Bounty & Authorization Rule",
          meta: {
            summary:
              "Never assume that a company's entire infrastructure is in scope just because its main website is listed. Stay strictly within documented targets and test environments."
          }
        },
        {
          id: "scope-output",
          label: "Output: Written Scope & Authorized Targets",
          meta: {
            summary:
              "Deliverable: A written scope document and an explicit list of authorized targets."
          }
        }
      ]
    },
    {
      id: "app-mapping",
      label: "Application Mapping",
      subtitle: "Stage 3: Understand how the application works",
      meta: {
        summary:
          "Do not immediately run injection payloads on every input. First use the application as a normal user while keeping Burp Proxy running to capture requests and build your own target endpoint inventory.",
        tableTitle: "Endpoint Inventory Template",
        table: {
          headers: ["Column", "What to Record"],
          rows: [
            ["Endpoint", "Discovered path from your target"],
            ["Method", "HTTP method observed"],
            ["Function", "Operation performed"],
            ["Auth / Roles", "Whether auth is required & which roles have access"],
            ["Security Interest", "Primary risk areas to investigate"]
          ]
        },
        references: [
          {
            label: "Reissuing requests with Burp Repeater — PortSwigger",
            url: "https://portswigger.net/burp/documentation/desktop/getting-started/reissuing-http-requests"
          }
        ]
      },
      children: [
        {
          id: "map-user-flows",
          label: "Browse as a Normal User",
          meta: {
            summary:
              "Walk through every feature, user role, and business workflow with Burp Proxy running."
          },
          children: [
            { id: "flow-register", label: "Register an account" },
            { id: "flow-login", label: "Log in" },
            { id: "flow-browse", label: "Browse core pages & items" },
            { id: "flow-cart-add", label: "Perform add / create actions" },
            { id: "flow-cart-qty", label: "Modify quantities & values" },
            { id: "flow-coupon", label: "Apply discounts or special rules" },
            { id: "flow-order", label: "Complete core transaction in authorized test env" },
            { id: "flow-history", label: "View history & past records" },
            { id: "flow-profile", label: "Update profile information" },
            { id: "flow-recovery", label: "Walk through password recovery" },
            { id: "flow-upload", label: "Explore file uploads & other features" }
          ]
        },
        {
          id: "map-burp",
          label: "Capture HTTP Traffic with Burp Proxy",
          meta: {
            summary:
              "Keep Burp Proxy running while exercising every user flow. Record your target's actual requests inside notes or Burp Repeater.",
            references: [
              {
                label: "PortSwigger — Reissuing HTTP Requests with Burp Repeater",
                url: "https://portswigger.net/burp/documentation/desktop/getting-started/reissuing-http-requests"
              }
            ]
          },
          children: [
            { id: "burp-auth", label: "Capture authenticated requests" },
            { id: "burp-unauth", label: "Capture unauthenticated requests" },
            { id: "burp-methods", label: "Record HTTP methods observed" },
            { id: "burp-params", label: "Record user-controlled inputs & body fields" },
            { id: "burp-sessions", label: "Observe session cookies & token headers" },
            { id: "burp-repeater", label: "Send key requests to Burp Repeater" }
          ]
        },
        {
          id: "map-questions",
          label: "Analyze Each Endpoint",
          children: [
            { id: "mq-op", label: "Which endpoint performs which operation?" },
            { id: "mq-params", label: "Which inputs & fields does it accept?" },
            { id: "mq-data", label: "What data is returned?" },
            { id: "mq-auth", label: "Does it require authentication?" },
            { id: "mq-roles", label: "Which user roles can access it?" },
            { id: "mq-sensitive", label: "Does it modify sensitive data?" }
          ]
        },
        {
          id: "map-inventory",
          label: "Output: Endpoint Inventory",
          meta: {
            summary:
              "Populate this inventory from your actual target traffic. It becomes your testing roadmap.",
            tableTitle: "Inventory Fields",
            table: {
              headers: ["Field", "Purpose"],
              rows: [
                ["Path", "Actual route discovered on the target"],
                ["Method", "HTTP method"],
                ["Function", "What the operation does"],
                ["Auth / Roles", "Access requirements"],
                ["Security Interest", "Risks to test (IDOR, authz, logic, upload, etc.)"]
              ]
            }
          },
          children: [
            { id: "inv-path", label: "Document discovered route" },
            { id: "inv-method", label: "Document HTTP method" },
            { id: "inv-func", label: "Document functional purpose" },
            { id: "inv-roles", label: "Document auth & role requirements" },
            { id: "inv-interest", label: "Tag security interest areas" }
          ]
        }
      ]
    },
    {
      id: "attack-surface",
      label: "Attack Surface Analysis",
      subtitle: "Stage 4: Identify where vulnerabilities could exist",
      meta: {
        summary:
          "Think like an attacker. Don't just test inputs blindly — understand the security assumptions behind the functionality. Map entry points, trust boundaries, and sensitive operations."
      },
      children: [
        {
          id: "asa-elements",
          label: "Map Critical Elements",
          children: [
            { id: "asa-entry", label: "Entry points & user-controlled inputs" },
            { id: "asa-identifiers", label: "Object identifiers & state tokens" },
            { id: "asa-endpoints", label: "API endpoints & HTTP methods" },
            {
              id: "asa-trust",
              label: "Trust Boundaries",
              children: [
                { id: "tb-client-server", label: "Client vs Server" },
                { id: "tb-role-role", label: "User Role vs Role" },
                { id: "tb-tenant", label: "Tenant vs Tenant" },
                { id: "tb-public-internal", label: "Public vs Internal" }
              ]
            },
            { id: "asa-sensitive", label: "Sensitive operations & state changes" }
          ]
        },
        {
          id: "asa-idor",
          label: "Access Control / IDOR Analysis",
          meta: {
            summary:
              "Inspect every object-referencing operation for missing server-side ownership validation."
          },
          children: [
            { id: "idor-change-id", label: "What happens if I change the object identifier?" },
            { id: "idor-cross-user", label: "Can User A access User B's resource?" },
            { id: "idor-unauth", label: "Can an unauthenticated user access it?" },
            { id: "idor-server-check", label: "Does the server validate ownership?" },
            { id: "idor-invoice", label: "Can I access another user's private records or PII?" }
          ]
        },
        {
          id: "asa-logic",
          label: "Business Logic Analysis",
          meta: {
            summary:
              "Question every assumption the workflow relies on."
          },
          children: [
            { id: "bl-reuse", label: "Can a single-use code or action be applied multiple times?" },
            { id: "bl-expired", label: "Can expired tokens, codes, or offers still be used?" },
            { id: "bl-value", label: "Can discount, price, or quantity values be manipulated?" },
            { id: "bl-excluded", label: "Can restricted rules be applied to excluded items?" },
            { id: "bl-bypass", label: "Can workflow restrictions or prerequisites be bypassed?" }
          ]
        },
        {
          id: "asa-mindset",
          label: "Core Rule: Question Security Assumptions",
          meta: {
            summary:
              "Don't just test inputs blindly. Understand the business and security assumptions behind every feature and state transition."
          }
        }
      ]
    },
    {
      id: "vuln-assessment",
      label: "Vulnerability Assessment",
      subtitle: "Stage 5: Systematic testing by functionality",
      meta: {
        summary:
          "Organize testing by application functionality rather than randomly switching between payloads. Test authentication, authorization, sessions, input handling, file uploads, APIs, and business logic.",
        tableTitle: "Feature-by-Feature Testing Matrix",
        table: {
          headers: ["Application Feature", "What to Investigate"],
          rows: [
            ["Login", "SQLi, authentication bypass, brute-force controls"],
            ["Registration", "Mass assignment, validation, account enumeration"],
            ["Password reset", "Token security, account takeover"],
            ["Profile", "IDOR, mass assignment, stored XSS"],
            ["Search", "Reflected XSS, SQLi, injection"],
            ["File upload", "Extension validation, content-type validation, storage access"],
            ["Orders", "IDOR, price manipulation, authorization"],
            ["Coupons", "Business logic, race conditions"],
            ["APIs", "BOLA, broken authentication, excessive data exposure"],
            ["Admin panel", "Privilege escalation, access control"],
            ["Sessions", "Cookie flags, fixation, invalidation"]
          ]
        }
      },
      children: [
        {
          id: "va-process",
          label: "Per-Feature Testing Process",
          meta: {
            summary: "Follow this 8-step disciplined sequence for every feature you test."
          },
          children: [
            { id: "vp-1", label: "1. Understand normal behaviour" },
            { id: "vp-2", label: "2. Capture original HTTP request" },
            { id: "vp-3", label: "3. Identify user-controlled inputs" },
            { id: "vp-4", label: "4. Change one variable at a time" },
            { id: "vp-5", label: "5. Observe the response" },
            { id: "vp-6", label: "6. Compare behaviour across users & roles" },
            { id: "vp-7", label: "7. Investigate unexpected results" },
            { id: "vp-8", label: "8. Validate security impact" }
          ]
        },
        {
          id: "va-features",
          label: "Testing by Feature",
          children: [
            {
              id: "feat-login",
              label: "Login",
              children: [
                { id: "fl-sqli", label: "SQL injection" },
                { id: "fl-bypass", label: "Authentication bypass" },
                { id: "fl-brute", label: "Brute-force controls" }
              ]
            },
            {
              id: "feat-register",
              label: "Registration",
              children: [
                { id: "fr-mass", label: "Mass assignment" },
                { id: "fr-val", label: "Input validation" },
                { id: "fr-enum", label: "Account enumeration" }
              ]
            },
            {
              id: "feat-reset",
              label: "Password Reset",
              children: [
                { id: "fres-token", label: "Token security" },
                { id: "fres-ato", label: "Account takeover" }
              ]
            },
            {
              id: "feat-profile",
              label: "Profile",
              children: [
                { id: "fp-idor", label: "IDOR" },
                { id: "fp-mass", label: "Mass assignment" },
                { id: "fp-xss", label: "Stored XSS" }
              ]
            },
            {
              id: "feat-search",
              label: "Search",
              children: [
                { id: "fs-xss", label: "Reflected XSS" },
                { id: "fs-sqli", label: "SQL injection" },
                { id: "fs-inj", label: "Other injection" }
              ]
            },
            {
              id: "feat-upload",
              label: "File Upload",
              children: [
                { id: "fu-ext", label: "Extension validation" },
                { id: "fu-ct", label: "Content-type validation" },
                { id: "fu-storage", label: "Storage access controls" }
              ]
            },
            {
              id: "feat-orders",
              label: "Orders / Transactions",
              children: [
                { id: "fo-idor", label: "IDOR" },
                { id: "fo-price", label: "Price manipulation" },
                { id: "fo-authz", label: "Authorization" }
              ]
            },
            {
              id: "feat-coupons",
              label: "Coupons / Discounts",
              children: [
                { id: "fc-logic", label: "Business logic" },
                { id: "fc-race", label: "Race conditions" }
              ]
            },
            {
              id: "feat-apis",
              label: "APIs",
              children: [
                { id: "fa-bola", label: "BOLA" },
                { id: "fa-auth", label: "Broken authentication" },
                { id: "fa-data", label: "Excessive data exposure" }
              ]
            },
            {
              id: "feat-admin",
              label: "Admin Panel",
              children: [
                { id: "fad-privesc", label: "Privilege escalation" },
                { id: "fad-ac", label: "Access control" }
              ]
            },
            {
              id: "feat-sessions",
              label: "Sessions",
              children: [
                {
                  id: "fses-flags",
                  label: "Cookie Flags",
                  children: [
                    { id: "cf-httponly", label: "HttpOnly" },
                    { id: "cf-secure", label: "Secure" },
                    { id: "cf-samesite", label: "SameSite" }
                  ]
                },
                {
                  id: "fses-life",
                  label: "Session Lifecycle",
                  children: [
                    { id: "sl-fixation", label: "Session fixation" },
                    { id: "sl-rotation", label: "Rotation on login" },
                    { id: "sl-invalidation", label: "Invalidation on logout / reset" },
                    { id: "sl-expiry", label: "Idle & absolute timeouts" }
                  ]
                }
              ]
            }
          ]
        }
      ]
    },
    window.VAPT_VULNERABILITIES,
    {
      id: "exploitation",
      label: "Exploitation & Validation",
      subtitle: "Stage 6: Reproduce & demonstrate impact safely",
      meta: {
        summary:
          "Finding suspicious behaviour is not the same as confirming a vulnerability. Receiving a successful HTTP response after tampering with an identifier alone does not prove authorization failure — establish ownership, missing checks, reproducibility, and real impact using two authorized test accounts."
      },
      children: [
        { id: "exp-repro", label: "Reproduce suspected vulnerability consistently" },
        { id: "exp-ownership", label: "Confirm accessed resource belongs to another test user" },
        { id: "exp-sensitive", label: "Verify current account accesses sensitive data" },
        { id: "exp-missing-check", label: "Confirm authorization check is missing" },
        { id: "exp-impact", label: "Demonstrate actual security impact safely" },
        {
          id: "exp-two-accounts",
          label: "Use two authorized test accounts",
          meta: {
            summary:
              "Establish the access-control boundary strictly with two authorized test accounts. Never access real customers' data to prove a finding."
          }
        },
        {
          id: "exp-no-real-data",
          label: "Never access real customer data",
          meta: {
            summary:
              "Stop immediately once proof of unauthorized access is confirmed between controlled test accounts."
          }
        }
      ]
    },
    {
      id: "reporting-retesting",
      label: "Reporting & Retesting",
      subtitle: "Stage 7: Document findings & verify fixes",
      meta: {
        summary:
          "Deliver actionable, professional security findings with evidence, severity, impact, reproduction steps, and remediation — then retest to verify developer fixes truly resolve every reported issue.",
        tableTitle: "Required Report Fields",
        table: {
          headers: ["Field", "What You Document"],
          rows: [
            ["Title", "Clear vulnerability name"],
            ["Severity", "Critical / High / Medium / Low / Informational"],
            ["Affected endpoint", "Actual URL and HTTP method from target"],
            ["Description", "What is wrong"],
            ["Steps to reproduce", "Exact sequence"],
            ["Proof of concept", "Requests, responses, screenshots"],
            ["Impact", "What an attacker could achieve"],
            ["Remediation", "How developers should fix it"],
            ["References", "Relevant security standards"]
          ]
        }
      },
      children: [
        {
          id: "rep-fields",
          label: "Report Structure Checklist",
          children: [
            { id: "rf-title", label: "Title" },
            {
              id: "rf-severity",
              label: "Severity",
              children: [
                { id: "sev-critical", label: "Critical" },
                { id: "sev-high", label: "High" },
                { id: "sev-medium", label: "Medium" },
                { id: "sev-low", label: "Low" },
                { id: "sev-info", label: "Informational" }
              ]
            },
            { id: "rf-endpoint", label: "Affected URL & HTTP method" },
            { id: "rf-desc", label: "Description" },
            { id: "rf-steps", label: "Steps to reproduce" },
            {
              id: "rf-poc",
              label: "Proof of Concept",
              children: [
                { id: "poc-req", label: "Original & modified HTTP requests" },
                { id: "poc-res", label: "Corresponding HTTP responses" },
                { id: "poc-shots", label: "Screenshots / recordings" }
              ]
            },
            { id: "rf-impact", label: "Impact" },
            { id: "rf-remed", label: "Remediation" },
            { id: "rf-refs", label: "References" }
          ]
        },
        {
          id: "rep-template",
          label: "Professional Finding Template",
          meta: {
            summary:
              "Use this structure for every validated issue so developers can understand, reproduce, and fix it quickly.",
            codeTitle: "Finding Template",
            code: [
              "Title:       <Clear vulnerability name>",
              "Severity:    <Critical | High | Medium | Low | Informational>",
              "Target:      <Affected HTTP method & path>",
              "Description: <Root cause and affected functionality>",
              "Steps:       <Exact numbered reproduction sequence>",
              "Evidence:    <Sanitized requests, responses, screenshots>",
              "Impact:      <Realistic attacker outcome>",
              "Remediation: <Actionable server-side fix>",
              "References:  <OWASP / CWE / PortSwigger links>"
            ].join("\n")
          }
        },
        {
          id: "retesting",
          label: "Retesting",
          meta: {
            summary:
              "Verify that the developer's fixes actually resolve the reported issues without introducing bypasses or regressions."
          },
          children: [
            { id: "rt-retest", label: "Re-run exact PoC steps against patched build" },
            { id: "rt-bypass", label: "Test edge cases & common bypass variants" },
            { id: "rt-roles", label: "Confirm fix across all affected user roles" },
            { id: "rt-regression", label: "Check for regressions in normal functionality" },
            { id: "rt-update", label: "Update finding status & retest report" }
          ]
        }
      ]
    }
  ]
};
