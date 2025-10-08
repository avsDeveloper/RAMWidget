#!/bin/bash

# Setup script to configure passwordless RAM clearing
# This creates a sudoers rule that allows the specific command without password

echo "Setting up passwordless RAM clearing..."

# Check if sudo is available
if ! command -v sudo &> /dev/null; then
    echo "Warning: sudo is not available in this environment."
    echo "This appears to be a sandboxed environment where RAM clearing may not be possible."
    echo "The applet will still work but RAM clearing functionality will be limited."
    exit 0
fi

# Create a sudoers rule for the RAM clearing command
SUDOERS_FILE="/etc/sudoers.d/ram-cleaner"
SUDOERS_CONTENT="# Allow RAM cache clearing without password
$USER ALL=(root) NOPASSWD: /usr/bin/tee /proc/sys/vm/drop_caches"

# Create the sudoers file
echo "$SUDOERS_CONTENT" | sudo tee "$SUDOERS_FILE" > /dev/null

# Set correct permissions
sudo chmod 440 "$SUDOERS_FILE"

echo "Sudoers rule created successfully!"
echo "You can now clear RAM without entering a password."
echo ""
echo "To test, run: echo 1 | sudo tee /proc/sys/vm/drop_caches"
