# Client Runbook: Deploy the Web App to Windows EC2

This runbook configures GitHub Actions to build this Vite application and deploy it to IIS on a Windows EC2 instance. Complete the sections in order. Values in angle brackets, such as `<OWNER>`, are placeholders and must be replaced.

## 1. Architecture and prerequisites

- One self-hosted Windows runner on EC2 checks out the source, sets up Node.js, installs dependencies, builds the site, and copies it into IIS.
- GitHub Actions coordinates the job. The build does not use a temporary GitHub-hosted Ubuntu runner, and there is no artifact upload/download between jobs.
- EC2 does not need inbound SSH or WinRM access for deployment. The runner initiates outbound HTTPS connections to GitHub, the Node.js download source if needed, and the npm package registry.
- GitHub does not charge hosted-runner compute minutes for this self-hosted job. AWS continues to charge for the EC2 instance and storage. The runner and build execute on the IIS server, so restrict who can update `main` and the workflow.

You need a GitHub account with permission to create/manage the repository and runner, an AWS account with permission to create EC2 resources and security groups, and administrator access to the Windows instance.

### What happens during a deployment

```mermaid
flowchart LR
   Dev["Developer pushes to main"] --> Actions["GitHub Actions schedules one job"]
   Actions --> Runner["Windows self-hosted runner on EC2"]
   Runner --> Checkout["Checkout source and set up Node.js"]
   Checkout --> Build["npm ci and npm run build"]
   Build --> Dist["Static site files in dist/"]
   Dist --> Copy["PowerShell runs Robocopy to IIS_SITE_PATH"]
   Copy --> IIS["IIS serves the site over HTTP or HTTPS"]
   IIS --> Browser["Visitor's browser runs the React application"]
```

In plain terms:

1. A developer pushes a commit to `main`, or an authorized user manually starts the workflow in GitHub Actions.
2. GitHub Actions assigns the job to the Windows self-hosted runner service on EC2. The runner checks out the repository into its work folder.
3. `actions/setup-node` makes Node.js 20 available on EC2. The runner runs `npm ci` to install the locked dependencies, then runs `npm run build`.
4. Vite turns the React and TypeScript source into browser-ready files under `dist/`, such as `index.html`, JavaScript, CSS, images, and `web.config`. These files are created on the EC2 server; GitHub does not build or store a `site-dist` artifact in this workflow.
5. A PowerShell script reads the repository variable `IIS_SITE_PATH` and runs Robocopy to synchronize `dist/` into that directory. The workflow fails for Robocopy error codes 8 or greater; codes 0-7 are treated as successful results.
6. IIS reads the deployed files from its configured physical directory and sends them to visitors. The visitor's browser loads the page and executes the React JavaScript. IIS URL Rewrite uses `web.config` to send requests for client-side routes back to `index.html`.

**This is not a Windows executable.** The build output is a collection of static web files; there is no `.exe` or `.msi` application to install. **This workflow does not use Docker.** The repository's Dockerfile is a separate Linux Nginx deployment option and is not involved in this IIS-on-Windows setup. Docker is not required on EC2; IIS, the GitHub runner service, and outbound access to set up Node.js and install npm dependencies are required.

## 2. Create and populate the GitHub repository

1. Create a repository under the client-owned GitHub account or organization. Use `main` as the default branch and enable GitHub Actions for the repository or organization.
2. Add this project, including `package-lock.json`, `.github/workflows/deploy-windows-ec2.yml`, and `public/web.config`. Do not commit credentials, runner registration tokens, or AWS keys.
3. If pushing the existing local repository, update its `origin` to the new client repository and push `main`:

   ```powershell
   git remote set-url origin https://github.com/<OWNER>/<REPOSITORY>.git
   git branch -M main
   git push -u origin main
   ```

   If the local repository does not yet have an `origin`, use `git remote add origin https://github.com/<OWNER>/<REPOSITORY>.git` before pushing.

The workflow runs automatically on pushes to `main` and can also be started manually with `workflow_dispatch`. `actions/setup-node` makes Node.js 20 available to the job on the Windows EC2 runner; it does not need to be installed manually beforehand.

## 3. Create the Windows EC2 instance

Recommended starting point for this static frontend and deployment runner:

- AMI: Windows Server 2022 Base, 64-bit x86
- Instance: `t3.medium` (2 vCPU, 4 GiB RAM)
- Storage: 30-50 GiB gp3

Choose a larger instance if the server has other workloads or experiences high traffic. AWS instance availability and pricing vary by region.

Configure the network and security group:

- Allow inbound RDP (TCP 3389) only from approved administrator IP addresses. Do not expose RDP to the whole internet.
- Allow inbound HTTP (TCP 80) from users if serving the site directly over HTTP. Add HTTPS (TCP 443) only after configuring TLS or a load balancer.
- Allow outbound HTTPS (TCP 443) so the runner can contact GitHub Actions, download Node.js if it is not already cached, and install packages from the npm registry. No inbound runner-specific ports are required.
- For an instance in a private subnet, provide outbound connectivity through a NAT gateway or equivalent.

Connect to the instance using RDP and an administrator account.

## 4. Install IIS and URL Rewrite

Open PowerShell as Administrator on EC2 and install IIS:

```powershell
Install-WindowsFeature Web-Server -IncludeManagementTools
```

Install the IIS URL Rewrite module (x64) from the [official IIS URL Rewrite download page](https://www.iis.net/downloads/microsoft/url-rewrite). Reopen IIS Manager after installation. The app's `public/web.config` uses URL Rewrite so client-side routes resolve to `index.html`.

## 5. Create the IIS deployment directory and site

Use a dedicated directory for this application. The workflow's Robocopy `/MIR` option removes destination files that are not in the latest build, so do not point it at a directory containing unrelated content.

In Administrator PowerShell:

```powershell
New-Item -ItemType Directory -Force C:\inetpub\wwwroot\invoice-management | Out-Null
```

In IIS Manager, configure a site to use `C:\inetpub\wwwroot\invoice-management` as its physical path and bind it to HTTP on port 80. For a new, dedicated server, you can change **Default Web Site > Basic Settings > Physical path** to this directory. Ensure the site is started.

## 6. Install the GitHub self-hosted runner

1. In the repository, open **Settings > Actions > Runners > New self-hosted runner**. Choose **Windows** and **x64**.
2. On EC2, open **Administrator PowerShell** and follow GitHub's current download and extraction commands. Use `C:\actions-runner` as the runner application directory.
3. Run the `config.cmd` command shown by GitHub from `C:\actions-runner`. Use the repository URL and temporary registration token shown on that page. Tokens expire; do not save them in this document, source code, or a workflow.
4. Accept the default runner labels: `self-hosted`, `Windows`, and `X64`. These are the labels used by this workflow; do not add a custom label unless the workflow's `runs-on` value is changed to match.
5. Accept the default work folder (`_work`) and configure the runner as a Windows service when prompted. Record the service account selected during setup.
6. Confirm the runner appears **Online** under **Settings > Actions > Runners**.

The Windows service account must be able to modify the IIS deployment directory. If you selected the default `NT AUTHORITY\NETWORK SERVICE` account, grant it Modify permission:

```powershell
icacls C:\inetpub\wwwroot\invoice-management /grant "NT AUTHORITY\NETWORK SERVICE:(OI)(CI)M"
```

If a different service account was selected, grant Modify permission to that account instead. Keep the runner service running; GitHub displays it as **Idle** when it is online and waiting for a job.

## 7. Configure the repository variable

In GitHub, open **Settings > Secrets and variables > Actions > Variables > New repository variable** and add:

| Name | Value |
| --- | --- |
| `IIS_SITE_PATH` | `C:\inetpub\wwwroot\invoice-management` |

This is a path, not a password, so configure it as a repository variable rather than a secret. The workflow fails with a clear error if this variable is empty or not an absolute Windows path.

## 8. Run and verify the first deployment

1. Confirm the workflow file is present on the repository's `main` branch and the Windows runner is **Online**.
2. In GitHub, open **Actions > Build and deploy to Windows EC2 > Run workflow**, select `main`, and start the run. A push to `main` also triggers deployment automatically.
3. Confirm the **Build and deploy on Windows EC2** job succeeds. It builds the app on EC2 and synchronizes `dist/` directly into `IIS_SITE_PATH`.
4. Confirm the IIS directory contains `index.html`, `web.config`, and the `assets` directory.
5. Browse to the EC2 public DNS name or public IP over HTTP. Refresh a client-side route to verify the URL Rewrite fallback.

For a production URL, configure DNS and HTTPS separately. A common AWS option is an Application Load Balancer with an ACM certificate forwarding to the instance.

## 9. Operations and troubleshooting

- **Workflow job remains queued:** Confirm the runner is **Online**, has the default labels `self-hosted`, `Windows`, and `X64`, and is registered to this repository.
- **Missing `IIS_SITE_PATH` error:** Confirm the repository variable name and value exactly match the table above.
- **Robocopy access denied:** Grant the runner service account Modify permission on the deployment directory; check the service's **Log On As** account.
- **Robocopy reports a nonzero code:** Codes 0-7 indicate success (including files copied); codes 8 or greater indicate failure. The workflow handles this distinction.
- **Site returns 404 on a refreshed route:** Confirm URL Rewrite is installed and `web.config` is present in the IIS site directory.
- **Site cannot be reached externally:** Confirm the IIS site is started, the site binding uses the expected port, the Windows Firewall permits web traffic, and the EC2 security group allows inbound traffic on that port.
- **The workflow deployed an unwanted change:** The workflow deploys every push to `main`. Protect `main` with pull-request review and restrict who can update it.

The runner is both the build machine and deployment machine. It executes repository workflow code and npm build scripts on the IIS server. Keep the repository private where possible, protect `main` with pull-request reviews, restrict runner administration to trusted maintainers, and do not add untrusted pull-request workflows that execute on this runner.