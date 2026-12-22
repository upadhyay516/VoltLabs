# VoltLab Builds • Ember edition

This directory contains the Next.js application based on upadhyay516/VoltLabs main. The private preview is a separate catalog snapshot. This source uses the real Supabase queries and the original payment, order and staff routes.

## Run locally

Use Node 22 and npm ci. Copy .env.local.example to .env.local and use your existing VoltLab environment settings. Keep server credentials out of source control. Start with npm run dev. Run npm run build for a production check.

## Release

Use a branch of the original repository and review the diff before merging. Keep the existing Vercel environment settings, Supabase policies and authentication callback URLs. No database migration is required. Check login, stock, cart, test-mode payment and order tracking in staging before switching traffic. This release uses Next.js 15.5.31 with React 19. Check the Supabase Edge Runtime warning when updating the auth helpers.

## Design

The existing y2k preference key selects Ember to preserve profile compatibility. Other theme choices remain available. The hero uses a decorative generated illustration, separate from product photography. Edit components/Signal.tsx for motion, components/Store.tsx for page sections, and app/ember.css for layout and color. The canvas pauses offscreen and respects reduced motion.
