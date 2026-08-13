import * as cloudflare from "@pulumi/cloudflare";
import * as pulumi from "@pulumi/pulumi";

const config = new pulumi.Config();
const zoneId = config.require("zoneId");

// Compliant: carries both required tags.
const app = new cloudflare.DnsRecord("app", {
    zoneId: zoneId,
    name: "app",
    type: "CNAME",
    content: "app.example.com",
    ttl: 1,
    proxied: true,
    tags: ["owner:platform-team", "repo:jkodroff/pulumi-policy-cloudflare"],
});

// Set `pulumi config set demoViolation true` to add an untagged record and see the policy fire.
if (config.getBoolean("demoViolation")) {
    const legacy = new cloudflare.DnsRecord("legacy", {
        zoneId: zoneId,
        name: "legacy",
        type: "CNAME",
        content: "legacy.example.com",
        ttl: 1,
    });
}

export const appRecordName = app.name;
