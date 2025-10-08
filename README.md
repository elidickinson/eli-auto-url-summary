# Auto URL Summary

This Obsidian plugin automatically fetches URL titles and outputs a summary of the page using an LLM API.

## Features

- Enhance URLs with their titles and summaries
- Works with selected text containing single or multiple URLs
- Process all URLs in the current note at once
- Customizable LLM endpoint, API key, and model settings

## Usage

1. Select a URL or block of text containing URLs
2. Right-click and choose "Enhance with Title and Summary" from the context menu
3. Or use the command palette:
   - "Enhance selected URL(s) with titles and summaries"
   - "Enhance all URLs in current note with titles and summaries"

## Settings

- **LLM API Endpoint**: The endpoint URL for your OpenAI-compatible API (default: OpenAI)
- **LLM API Key**: Your API key for the LLM service
- **LLM Model**: The model to use for generating summaries (default: gpt-5-mini)

## Installation

1. Download the latest release
2. Extract the files to your Obsidian vault's `.obsidian/plugins/eli-auto-url-summary/` folder
3. Enable the plugin in Obsidian's settings

## Inspiration

This plugin was inspired by [obsidian-auto-link-title](https://github.com/zolrath/obsidian-auto-link-title/) by zolrath.

## License

MIT License - see LICENSE file for details
