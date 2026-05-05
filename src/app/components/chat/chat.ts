import { Component, ElementRef, ViewChild, signal, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GeminiService } from '../../services/gemini.service';
import { Message } from '../../models/message.model';
import { MarkdownModule } from 'ngx-markdown';
import { SidebarComponent } from "../sidebar/sidebar";

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, MarkdownModule, SidebarComponent],
  templateUrl: './chat.html',
  styleUrls: ['./chat.scss']
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  
  messages = signal<Message[]>([]);
  inputText = '';
  isLoading = false;
  
  exampleQuestions = [
    'Analyze Red-Black Tree Rotation',
    'Metaphor for Dynamic Programming',
    'Complexity of Heapify',
    'Backtracking Logic Examples'
  ];

  constructor(private geminiService: GeminiService) {}

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    if (this.scrollContainer) {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    }
  }

  setInput(text: string): void {
    this.inputText = text;
  }

  async sendMessage(): Promise<void> {
    const trimmedInput = this.inputText.trim();
    if (!trimmedInput || this.isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: trimmedInput,
      timestamp: Date.now()
    };

    this.messages.update(prev => [...prev, userMessage]);
    this.inputText = '';
    this.isLoading = true;

    try {
      const history = this.messages()
        .filter(msg => msg.role !== 'assistant' || msg !== userMessage)
        .map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        }));

      const responseText = await this.geminiService.generateDSAResponse(trimmedInput, history);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
        timestamp: Date.now()
      };

      this.messages.update(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'System Error: I encountered a glitch while processing that algorithm. Please try rephrasing your request.',
        timestamp: Date.now()
      };
      this.messages.update(prev => [...prev, errorMessage]);
    } finally {
      this.isLoading = false;
      this.scrollToBottom();
    }
  }
}