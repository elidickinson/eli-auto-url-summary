import { CheckIf } from "./checkif";
import { Editor, Plugin, Notice, Menu, requestUrl } from "obsidian";
import {
  AutoLinkTitleSettingTab,
  AutoLinkTitleSettings,
  DEFAULT_SETTINGS,
} from "./settings";

export default class AutoLinkTitle extends Plugin {
  settings: AutoLinkTitleSettings;

  async onload() {
    console.log("loading eli-auto-url-summary");
    await this.loadSettings();

    // Add command to enhance all links in the active note
    this.addCommand({
      id: "enhance-all-links-in-note",
      name: "Enhance all URLs in current note with titles and summaries",
      callback: () => this.enhanceAllLinksInNote(),
    });

    // Add command to enhance selected text/URL
    this.addCommand({
      id: "enhance-selected-text",
      name: "Enhance selected URL(s) with titles and summaries",
      callback: () => this.enhanceSelectedText(),
    });

    // Add context menu item for links
    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu: Menu, editor: Editor) => {
        // Get selected text
        const selectedText = editor.getSelection();

        // Check if the selected text is a URL
        if (selectedText && CheckIf.isUrl(selectedText)) {
          menu.addItem((item) => {
            item.setTitle("Enhance with Title and Summary")
              .setIcon("link")
              .onClick(async () => {
                await this.enhanceLink(editor, selectedText);
              });
          });
        } else if (selectedText && selectedText.length > 0) {
          // Check if selected text contains URLs
          const urlRegex = new RegExp(DEFAULT_SETTINGS.lineRegex);
          const urls = selectedText.match(urlRegex);

          if (urls && urls.length > 0) {
            menu.addItem((item) => {
              item.setTitle(`Enhance ${urls.length} link${urls.length > 1 ? 's' : ''} with Title and Summary`)
                .setIcon("link")
                .onClick(async () => {
                  await this.enhanceMultipleLinks(editor, selectedText, urls);
                });
            });
          }
        } else {
          // Check if cursor is on a link in the file by examining a larger range
          const cursorPos = editor.getCursor();
          // Get a larger range around the cursor to check for URLs
          const startRange = { line: cursorPos.line, ch: Math.max(0, cursorPos.ch - 100) };
          const endRange = { line: cursorPos.line, ch: cursorPos.ch + 100 };
          const textAroundCursor = editor.getRange(startRange, endRange);

          // Find URLs in the text around cursor
          const urlRegex = new RegExp(DEFAULT_SETTINGS.lineRegex);
          let match;
          while ((match = urlRegex.exec(textAroundCursor)) !== null) {
            const url = match[0];
            const urlStartCh = startRange.ch + match.index;
            const urlEndCh = urlStartCh + url.length;

            // Check if cursor is within this URL
            if (cursorPos.ch >= urlStartCh && cursorPos.ch <= urlEndCh) {
              menu.addItem((item) => {
                item.setTitle("Enhance with Title and Summary")
                  .setIcon("link")
                  .onClick(async () => {
                    // Select the URL and enhance it
                    const urlStartPos = { line: cursorPos.line, ch: urlStartCh };
                    const urlEndPos = { line: cursorPos.line, ch: urlEndCh };
                    editor.setSelection(urlStartPos, urlEndPos);
                    await this.enhanceLink(editor, url);
                  });
              });
              break;
            }
          }
        }
      })
    );

    this.addSettingTab(new AutoLinkTitleSettingTab(this.app, this));
  }

  async enhanceLink(editor: Editor, url: string): Promise<void> {
    if (!navigator.onLine) {
      new Notice("No internet connection. Cannot fetch title and summary.");
      return;
    }

    try {
      const enhancedLink = await this.processUrl(url);
      editor.replaceSelection(enhancedLink);
    } catch (error) {
      console.error(error);
      new Notice("Error enhancing link with title and summary.");
    }
  }

  async enhanceMultipleLinks(editor: Editor, selectedText: string, urls: RegExpMatchArray): Promise<void> {
    if (!navigator.onLine) {
      new Notice("No internet connection. Cannot fetch title and summary.");
      return;
    }

    try {
      let enhancedText = selectedText;

      // Process each URL in the selection
      for (const url of urls) {
        const enhancedLink = await this.processUrl(url);
        // Replace the URL with the enhanced link in the text
        enhancedText = enhancedText.replace(url, enhancedLink);
      }

      // Replace the selected text with the enhanced version
      editor.replaceSelection(enhancedText);

      new Notice(`Enhanced ${urls.length} link${urls.length > 1 ? 's' : ''} with titles and summaries.`);
    } catch (error) {
      console.error(error);
      new Notice("Error enhancing links with titles and summaries.");
    }
  }

  async enhanceAllLinksInNote(): Promise<void> {
    if (!navigator.onLine) {
      new Notice("No internet connection. Cannot fetch title and summary.");
      return;
    }

    // Get the active editor
    const activeEditor = this.app.workspace.activeEditor?.editor;
    if (!activeEditor) {
      new Notice("No active editor found.");
      return;
    }

    // Get the entire content of the note
    const noteContent = activeEditor.getValue();

    // Find all URLs in the note
    const urlRegex = new RegExp(DEFAULT_SETTINGS.lineRegex);
    const urls = noteContent.match(urlRegex);

    if (!urls || urls.length === 0) {
      new Notice("No URLs found in the current note.");
      return;
    }

    try {
      let enhancedContent = noteContent;

      // Process each URL in the note
      for (const url of urls) {
        const enhancedLink = await this.processUrl(url);
        // Replace the URL with the enhanced link in the content
        enhancedContent = enhancedContent.replace(url, enhancedLink);
      }

      // Update the note content with the enhanced version
      activeEditor.setValue(enhancedContent);

      new Notice(`Enhanced ${urls.length} link${urls.length > 1 ? 's' : ''} in the current note with titles and summaries.`);
    } catch (error) {
      console.error(error);
      new Notice("Error enhancing links in the note with titles and summaries.");
    }
  }

  async enhanceSelectedText(): Promise<void> {
    if (!navigator.onLine) {
      new Notice("No internet connection. Cannot fetch title and summary.");
      return;
    }

    // Get the active editor
    const activeEditor = this.app.workspace.activeEditor?.editor;
    if (!activeEditor) {
      new Notice("No active editor found.");
      return;
    }

    // Get selected text
    const selectedText = activeEditor.getSelection();

    // Check if the selected text is a URL
    if (selectedText && CheckIf.isUrl(selectedText)) {
      const enhancedLink = await this.processUrl(selectedText);
      activeEditor.replaceSelection(enhancedLink);
    } else if (selectedText && selectedText.length > 0) {
      // Check if selected text contains URLs
      const urlRegex = new RegExp(DEFAULT_SETTINGS.lineRegex);
      const urls = selectedText.match(urlRegex);

      if (urls && urls.length > 0) {
        let enhancedText = selectedText;

        // Process each URL in the selection
        for (const url of urls) {
          const enhancedLink = await this.processUrl(url);
          // Replace the URL with the enhanced link in the text
          enhancedText = enhancedText.replace(url, enhancedLink);
        }

        // Replace the selected text with the enhanced version
        activeEditor.replaceSelection(enhancedText);

        new Notice(`Enhanced ${urls.length} link${urls.length > 1 ? 's' : ''} with titles and summaries.`);
      } else {
        new Notice("No URLs found in selected text.");
      }
    } else {
      new Notice("No text selected.");
    }
  }

async processUrl(url: string): Promise<string> {
    // Fetch title and content for summary in one request
    const { title, content } = await this.fetchUrlTitleAndContent(url);
    
    // Fetch summary using the content we already fetched
    const summary = await this.fetchUrlSummaryFromContent(content);
    
    // Build the enhanced link, omitting title/summary if unavailable
    let enhancedLink = url;
    if (title && title !== url) {
      enhancedLink += ` - ${title}`;
    }
    if (summary) {
      enhancedLink += ` - ${summary}`;
    }
    
    return enhancedLink;
  }

  async fetchUrlTitleAndContent(url: string): Promise<{ title: string; content: string }> {
    try {
      // Fetch the page content
      const response = await requestUrl({ url: url });
      if (!response.headers["content-type"].includes("text/html")) {
        // For non-HTML content, use the URL's final segment as title
        const finalSegment = url.split("/").pop() || url;
        return { title: finalSegment, content: "" };
      }
      const html = response.text;

      // Parse HTML to extract title and content
      const doc = new DOMParser().parseFromString(html, "text/html");

      // Extract title
      const titleElement = doc.querySelector("title");
      let title = "";

      if (titleElement && titleElement.textContent.trim()) {
        title = titleElement.textContent.trim();
      } else if (titleElement && titleElement.getAttribute("no-title")) {
        // If site is javascript based and has a no-title attribute when unloaded, use it
        title = titleElement.getAttribute("no-title") || url;
      } else {
        // Otherwise if the site has no title/requires javascript simply return the URL
        title = url;
      }

      // Extract text content from HTML body
      const body = doc.querySelector("body");
      if (!body) {
        return { title, content: "" };
      }

      // Remove script and style elements
      body.querySelectorAll("script, style").forEach(el => el.remove());
      const textContent = body.textContent.trim().substring(0, this.settings.textContentLimit); // Limit content size

      return { title, content: textContent };
    } catch (error) {
      console.error(error);
      return { title: url, content: "" };
    }
  }

  async fetchUrlSummaryFromContent(content: string): Promise<string> {
    if (!content) {
      return "";
    }

    try {
      // Call LLM API for summary
      const summaryResponse = await requestUrl({
        url: this.settings.llmEndpoint,
        method: "POST",
        headers: {
          "Authorization": `Bearer ${this.settings.llmApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: this.settings.llmModel,
          messages: [{
            role: "user",
            content: `Summarize this web page content in one sentence: ${content}`
          }],
          max_tokens: 100
        })
      });

      const summaryData = await summaryResponse.json;
      return summaryData.choices[0].message.content.trim() || "";
    } catch (error) {
      console.error(error);
      return "";
    }
  }

  onunload() {
    console.log("unloading eli-auto-url-summary");
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}
