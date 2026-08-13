import * as cloudflare from "@pulumi/cloudflare";
import { PolicyPack, validateResourceOfType } from "@pulumi/policy";

// Cloudflare DNS record tags are a flat list of strings, conventionally in "name:value" form.
// See https://www.pulumi.com/registry/packages/cloudflare/api-docs/dnsrecord/
const requiredTags = ["owner", "repo"];

new PolicyPack("cloudflare", {
    policies: [
        {
            name: "dns-record-required-tags",
            description:
                "Cloudflare DNS records must be tagged with 'owner' and 'repo' so that every record " +
                "can be traced back to the team that owns it and the repository that declares it.",
            enforcementLevel: "advisory",
            validateResource: validateResourceOfType(cloudflare.DnsRecord, (record, args, reportViolation) => {
                const missing = requiredTags.filter(tag => !hasTag(record.tags, tag));
                if (missing.length > 0) {
                    reportViolation(
                        `Cloudflare DNS record is missing required tag(s): ${missing.join(", ")}. ` +
                        `Expected tags of the form ${requiredTags.map(t => `"${t}:<value>"`).join(", ")}.`);
                }
            }),
        },
    ],
});

// hasTag reports whether tags contains an entry naming the given tag with a non-empty value,
// e.g. hasTag(["owner:platform-team"], "owner") is true but hasTag(["owner:"], "owner") is not.
// Cloudflare lowercases tags, so names are compared case-insensitively.
function hasTag(tags: string[] | undefined, name: string): boolean {
    return (tags || []).some(tag => {
        const separator = tag.indexOf(":");
        if (separator < 0) {
            return false;
        }
        return tag.slice(0, separator).trim().toLowerCase() === name
            && tag.slice(separator + 1).trim() !== "";
    });
}
