# Stage 1: build the React frontend
FROM node:20-alpine AS client
WORKDIR /client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Stage 2: build the Go server, embedding the React build
FROM golang:1.22-alpine AS server
WORKDIR /src
COPY server/go.mod ./
RUN go mod download
COPY server/ ./
# Replace the placeholder web/ with the real build so //go:embed picks it up
RUN rm -rf web
COPY --from=client /client/dist ./web
RUN CGO_ENABLED=0 go build -o /reaction-timer .

# Stage 3: minimal runtime image
FROM alpine:3.20
COPY --from=server /reaction-timer /reaction-timer
EXPOSE 8080
ENV PORT=8080
ENTRYPOINT ["/reaction-timer"]
