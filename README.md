# School Results Portal (Static) — Group 3

CI/CD + Kubernetes project. A static results portal served by Nginx, built with a **multi-stage Docker build** (small image) and exposed through a **Kubernetes Ingress** at the `/results` path.

## Structure

```
src/                     static site (HTML/CSS/JS + data/results.json)
scripts/test.js          unit tests        (npm test)
scripts/build.js         minifies src/ -> dist/ (npm run build)
Dockerfile               stage 1 node:20-alpine (test + minify) -> stage 2 nginx:1.27-alpine
nginx.conf               serves the app under /results/, health check at /healthz
k8s/                     deployment.yaml, service.yaml, ingress.yaml
.github/workflows/main.yml   jobs: test -> build -> push -> deploy
```

## 1. Build, run and push the image (Ubuntu)

```bash
# build (tests run inside the build: if they fail, the build fails)
docker build -t layne237/school-results-portal:1.0.0 .

# image size — for the report (compare with a single-stage build)
docker images | grep school-results-portal

# run locally and open http://localhost:8080/results/
docker run -d --name portal -p 8080:80 layne237/school-results-portal:1.0.0
curl http://localhost:8080/healthz

# push to Docker Hub
docker login -u layne237
docker tag layne237/school-results-portal:1.0.0 layne237/school-results-portal:latest
docker push layne237/school-results-portal:1.0.0
docker push layne237/school-results-portal:latest
```

## 2. Deploy on Minikube with Ingress

```bash
minikube start --driver=docker
minikube addons enable ingress
kubectl wait -n ingress-nginx --for=condition=ready pod \
  -l app.kubernetes.io/component=controller --timeout=180s

kubectl apply -f k8s/
kubectl rollout status deployment/school-results-portal
kubectl get pods,svc,ingress

# map the domain to the cluster, then open http://school-portal.local/results/
echo "$(minikube ip) school-portal.local" | sudo tee -a /etc/hosts
curl http://school-portal.local/results/
```

## 3. GitHub Actions secrets

Repo → Settings → Secrets and variables → Actions → New repository secret:

- `DOCKERHUB_USERNAME` = your Docker Hub username
- `DOCKERHUB_TOKEN` = Docker Hub access token (Docker Hub → Account settings → Personal access tokens, Read & Write)

Every push runs `test` and `build`. A push to `main` also runs `push` (tags: commit SHA + `latest`) and `deploy` (a Minikube cluster inside the runner applies `k8s/` and checks `/results/` through the Ingress).

## Demo matricules

`LBD2026-001`, `LBD2026-002`, `LBD2026-003`
