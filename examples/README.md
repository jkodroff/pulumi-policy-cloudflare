# Example program

A minimal Cloudflare program for exercising the policy pack in the parent directory. It declares one
compliant DNS record, plus an untagged one behind the `demoViolation` config flag.

```bash
npm install
pulumi stack init dev
pulumi config set zoneId <your-cloudflare-zone-id>
pulumi config set cloudflare:apiToken --secret <your-cloudflare-api-token>

pulumi preview --policy-pack ..                 # passes
pulumi config set demoViolation true
pulumi preview --policy-pack ..                 # reports the missing owner/repo tags
```

`pulumi preview` does not call the Cloudflare API to create these records, so any well-formed zone ID
and API token are enough to see the policy run. Don't `pulumi up` unless you mean to create real DNS
records in that zone. See [Cloudflare configuration options](https://www.pulumi.com/registry/packages/cloudflare/installation-configuration/)
for credential setup.
