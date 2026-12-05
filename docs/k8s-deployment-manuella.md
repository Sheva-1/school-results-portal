# Kubernetes Deployment on Minikube (Manuella)

## Tools
Ubuntu, Docker 29.9.3, Minikube v1.39.0, kubectl 1.35.11

## Steps and commands
1. Cloned the repository: git clone https://github.com/Sheva-1/school-results-portal
2. Installed Minikube (binary in /usr/local/bin) and kubectl (snap).
3. Started the cluster: minikube start (Docker driver)
4. Deployed the manifests: kubectl apply -f k8s/ (deployment, service and ingress created)
5. Checked the pods: kubectl get pods (2 pods reached 1/1 Running)
6. Enabled the Ingress controller: minikube addons enable ingress
7. Waited for the controller pod in the ingress-nginx namespace to be Running
8. Mapped the domain: echo "$(minikube ip) school-portal.local" | sudo tee -a /etc/hosts
9. Verified: kubectl get pods,svc,ingress and curl http://school-portal.local/results/

## Result
- 2 pods Running, Service ClusterIP on port 80
- Ingress school-portal.local got the address 192.168.49.2
- curl returned the School Results Portal page, so the app is reachable through the Ingress at /results/

## Problems and solutions
- minikube: command not found -> installed the minikube binary
- curl: (56) Connection reset by peer (slow network) -> resumed the download with curl -C -
- kubectl: command not found -> sudo snap install kubectl --classic
- minikube service "has no node port" -> the Service is ClusterIP, so the app is reached through the Ingress
- Ingress had no ADDRESS at first -> the ingress addon was not enabled yet; enabling it fixed it
