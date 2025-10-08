import AutoLinkTitle from "main";
import { App, PluginSettingTab, Setting } from "obsidian";

export interface AutoLinkTitleSettings {
  regex: RegExp;
  lineRegex: RegExp;
  linkRegex: RegExp;
  linkLineRegex: RegExp;
  imageRegex: RegExp;
  llmEndpoint: string;
  llmApiKey: string;
  llmModel: string;
  textContentLimit: number;
}

export const DEFAULT_SETTINGS: AutoLinkTitleSettings = {
  regex:
    /^(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})$/i,
  lineRegex:
    /(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})/gi,
  linkRegex:
    /^\[([^\[\]]*)\]\((https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})\)$/i,
  linkLineRegex:
    /\[([^\[\]]*)\]\((https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})\)/gi,
  imageRegex: /\.(gif|jpe?g|tiff?|png|webp|bmp|tga|psd|ai)$/i,
  llmEndpoint: "https://api.openai.com/v1/chat/completions",
  llmApiKey: "",
  llmModel: "gpt-5-mini",
  textContentLimit: 5000,
};

export class AutoLinkTitleSettingTab extends PluginSettingTab {
  plugin: AutoLinkTitle;

  constructor(app: App, plugin: AutoLinkTitle) {
    super(app, plugin);
    this.plugin = plugin;
  }

display(): void {
    let { containerEl } = this;

    containerEl.empty();
    containerEl.addClass("auto-link-title-settings");

    new Setting(containerEl)
      .setName("LLM API Endpoint")
      .setDesc("The endpoint URL for your OpenAI-compatible API")
      .addText((text) => {
        text.inputEl.addClass("auto-link-title-settings");
        return text
          .setValue(this.plugin.settings.llmEndpoint || "https://api.openai.com/v1/chat/completions")
          .onChange(async (value: string) => {
            this.plugin.settings.llmEndpoint = value;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("LLM API Key")
      .setDesc("API key for the LLM service")
      .addText((text) => {
        text.inputEl.addClass("auto-link-title-settings");
        return text
          .setValue(this.plugin.settings.llmApiKey || "")
          .onChange(async (value: string) => {
            this.plugin.settings.llmApiKey = value;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("LLM Model")
      .setDesc("The model to use for generating summaries")
      .addText((text) => {
        text.inputEl.addClass("auto-link-title-settings");
        return text
          .setValue(this.plugin.settings.llmModel || "gpt-5-mini")
          .onChange(async (value: string) => {
            this.plugin.settings.llmModel = value;
            await this.plugin.saveSettings();
          });
      });

    new Setting(containerEl)
      .setName("Text Content Limit")
      .setDesc("Maximum number of characters to extract from web pages for summarization")
      .addText((text) => {
        text.inputEl.addClass("auto-link-title-settings");
        text.inputEl.type = "number";
        return text
          .setValue(this.plugin.settings.textContentLimit?.toString() || "5000")
          .onChange(async (value: string) => {
            this.plugin.settings.textContentLimit = parseInt(value) || 5000;
            await this.plugin.saveSettings();
          });
      });
  }
}