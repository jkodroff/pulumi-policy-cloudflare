# pulumi-policy-cloudflare

A sample [Pulumi Policy Pack](https://www.pulumi.com/docs/insights/policy/) for Cloudflare resources, written in TypeScript.

## What this pack enforces

| Policy | Enforcement | Description |
| --- | --- | --- |
| `dns-record-required-tags` | `advisory` | Cloudflare DNS records must be tagged with `owner` and `repo`. |

Cloudflare DNS record [tags](https://www.pulumi.com/registry/packages/cloudflare/api-docs/dnsrecord/) are a flat list of strings, conventionally written as `name:value`. The policy requires an entry for each of `owner` and `repo` with a non-empty value; tag names are matched case-insensitively, since Cloudflare lowercases them.

```ts
tags: ["owner:platform-team", "repo:jkodroff/pulumi-policy-cloudflare"]  // passes
tags: ["owner:platform-team"]                                           // fails: missing repo
tags: ["owner", "repo"]                                                 // fails: no values
```

The rule ships as `advisory`, which prints a warning and lets the update proceed. To block updates instead, change `enforcementLevel` in [`index.ts`](./index.ts) to `"mandatory"`. See [enforcement levels](https://www.pulumi.com/docs/insights/policy/policy-packs/authoring/) for the full list.

## Prerequisites

- [Pulumi CLI](https://www.pulumi.com/docs/iac/download-install/)
- Node.js 18 or later
- `npm install` in this directory

## Run it locally

Point any `pulumi preview` or `pulumi up` at this directory with `--policy-pack`. This requires no Pulumi Cloud account and works with any [state backend](https://www.pulumi.com/docs/iac/concepts/state-and-backends/), including self-managed ones:

```bash
cd /path/to/your/pulumi/program
pulumi preview --policy-pack /path/to/pulumi-policy-cloudflare
pulumi up --policy-pack /path/to/pulumi-policy-cloudflare
```

A record missing its tags reports:

```
Policies:
    ⚠️ cloudflare@v0.1.0 (local: ..)
        - [advisory]  dns-record-required-tags  (cloudflare:index:DnsRecord: legacy)
          Cloudflare DNS record is missing required tag(s): owner, repo. Expected tags of the form "owner:<value>", "repo:<value>".
```

### Try it with the bundled example

[`examples/`](./examples) is a two-record Pulumi program for exercising the pack — see its [README](./examples/README.md) for setup:

```bash
cd examples
npm install
pulumi preview --policy-pack ..                 # compliant record only, passes
pulumi config set demoViolation true
pulumi preview --policy-pack ..                 # adds an untagged record, reports the violation
```

## Publish and enable it for your organization

Publishing to [Pulumi Cloud](https://www.pulumi.com/docs/insights/policy/policy-packs/) lets you apply the pack to every stack in an organization rather than passing `--policy-pack` by hand:

```bash
pulumi policy publish <org-name>
pulumi policy enable <org-name>/cloudflare latest
```

The pack version comes from `version` in [`package.json`](./package.json) (a `version` in [`PulumiPolicy.yaml`](./PulumiPolicy.yaml) takes precedence if set). Each `pulumi policy publish` creates a **new** version rather than replacing the existing one, so bump the version before republishing. Use `pulumi policy enable <org-name>/cloudflare <version>` to pin a specific one, and `pulumi policy disable` / `pulumi policy rm` to roll back.

## Learn more

- [Pulumi Policies overview](https://www.pulumi.com/docs/insights/policy/)
- [Get started with Policy as Code](https://www.pulumi.com/docs/insights/policy/get-started/)
- [Write your own policy packs](https://www.pulumi.com/docs/insights/policy/policy-packs/authoring/)
- [`PulumiPolicy.yaml` reference](https://www.pulumi.com/docs/insights/policy/policy-packs/project-file/)
- [Policy CLI commands](https://www.pulumi.com/docs/insights/policy/cli/)
- [`@pulumi/policy` API reference](https://www.pulumi.com/docs/reference/pkg/nodejs/pulumi/policy/)
- [Cloudflare `DnsRecord` resource](https://www.pulumi.com/registry/packages/cloudflare/api-docs/dnsrecord/)
- [More policy pack examples](https://github.com/pulumi/examples/tree/master/policy-packs)
