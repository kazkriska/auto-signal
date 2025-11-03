#!/usr/bin/env bash

IMAGE_NAME="signal-sdk"
CONTAINER_NAME="sigal-runtime"

# Check if the image already exists
if ! docker image inspect "$IMAGE_NAME" >/dev/null 2>&1; then
  echo "Image '$IMAGE_NAME' not found. Building..."
  docker build -t "$IMAGE_NAME" .
else
  echo "Image '$IMAGE_NAME' already exists. Skipping build."
fi

# Run the container
docker run -itd --name "$CONTAINER_NAME" --volume ./controllers/:/usr/src/controllers-4-sig "$IMAGE_NAME"
