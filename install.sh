#!/bin/bash

# RAM Cleaner Applet Installation Script

echo "Installing RAM Cleaner Applet for Linux Mint/Cinnamon..."

# Ask user if they want passwordless operation
echo ""
read -p "Do you want to enable passwordless RAM clearing? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Setting up passwordless sudo for RAM clearing..."
    ./setup-passwordless.sh
    SCRIPT_NAME="clearRamWidget-passwordless"
else
    echo "Using standard version with password prompt..."
    SCRIPT_NAME="clearRamWidget"
fi

# Create applet directory
APPLET_DIR="$HOME/.local/share/cinnamon/applets/ram-cleaner@ramwidget"
mkdir -p "$APPLET_DIR"

# Copy applet files
echo "Copying applet files..."
cp applet.js "$APPLET_DIR/"
cp metadata.json "$APPLET_DIR/"
cp settings-schema.json "$APPLET_DIR/"

# Copy custom icon
if [ -f "ram-cleaner-icon.svg" ]; then
    cp ram-cleaner-icon.svg "$APPLET_DIR/"
    echo "Custom broom icon installed."
fi

if [ -f "ram-cleaner-icon-22.svg" ]; then
    cp ram-cleaner-icon-22.svg "$APPLET_DIR/"
    echo "Panel-optimized icon installed."
fi

# Make the clearRamWidget scripts executable
chmod +x clearRamWidget
chmod +x clearRamWidget-passwordless

# Copy the selected script to the applet directory
cp "$SCRIPT_NAME" "$APPLET_DIR/"

# Install polkit policy (only if using password version)
if [[ "$SCRIPT_NAME" == "clearRamWidget" ]]; then
    echo "Installing polkit policy (requires sudo)..."
    sudo cp org.ramwidget.clear-ram.policy /usr/share/polkit-1/actions/
fi

# Restart Cinnamon to recognize the new applet
echo "Restarting Cinnamon..."
nohup cinnamon --replace > /dev/null 2>&1 &

echo ""
echo "Installation complete!"
echo ""
echo "To add the applet to your panel:"
echo "1. Right-click on the panel"
echo "2. Select 'Applets'"
echo "3. Look for 'RAM Cleaner' in the list"
echo "4. Click 'Add to panel'"
echo ""
echo "The applet will appear as a system icon on your panel."
if [[ "$SCRIPT_NAME" == "clearRamWidget-passwordless" ]]; then
    echo "Click it to clear RAM cache instantly (no password required)."
else
    echo "Click it to clear RAM cache, or right-click for menu options."
fi
