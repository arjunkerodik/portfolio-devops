# Portfolio DevOps Mini Project

Automated static portfolio deployment to **AWS S3** using **Git**, **GitHub Actions (CI/CD)**, **IAM**, **CloudFormation (IaC)**, **Docker**, and **CloudWatch**.

## Architecture
1. **Source Control (Git & GitHub):** Code and DevOps configs versioned in `main` and feature branches.
2. **CI/CD (GitHub Actions):** On every push to `main`, `.github/workflows/deploy.yml` authenticates via IAM and syncs files to S3 (`amzn-s3-portfolio-01bucket` in `eu-north-1`).
3. **Cloud Hosting (AWS S3):** Hosts the static portfolio website.
4. **Security (AWS IAM):** Dedicated IAM user (`Arjun_M_K`) with scoped credentials stored in GitHub Secrets.
5. **Infrastructure as Code (CloudFormation):** `template.yaml` defines the S3 static website bucket as code.
6. **Containerization (Docker):** `Dockerfile` packages the portfolio with `nginx:alpine` for portable local/container runs.
7. **Monitoring (AWS CloudWatch):** Billing alarm configured to monitor AWS usage.
