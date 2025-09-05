// 對話引擎單元測試
import { DialogueEngine } from '@/services/dialogue/dialogue-engine';
import { DialogueRequest } from '@/types/dialogue';
import { SalesTechnique } from '@/types/sales-technique';

// Mock dependencies
jest.mock('@/services/dialogue/customer-role');
jest.mock('@/services/dialogue/technique-analyzer');
jest.mock('@/services/rag/rag-core');

describe('DialogueEngine', () => {
  let dialogueEngine: DialogueEngine;
  let mockRequest: DialogueRequest;

  beforeEach(() => {
    dialogueEngine = new DialogueEngine();
    
    mockRequest = {
      message: '您好，我想了解一下您的產品',
      sessionId: 'test-session-123',
      selectedTechnique: 'SLS' as SalesTechnique,
      customerProfile: {
        id: 'customer-1',
        name: '張志明 (CTO)',
        industry: 'Technology',
        role: 'CTO',
        painPoints: ['技術債務', '團隊擴張'],
        budget: 'medium',
        decisionMakingStyle: 'analytical',
        communicationStyle: 'data-driven',
        objections: ['ROI 不明確', '實施複雜度'],
      },
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('processDialogue', () => {
    it('should process a dialogue request successfully', async () => {
      const response = await dialogueEngine.processDialogue(mockRequest);

      expect(response).toBeDefined();
      expect(response.sessionId).toBe(mockRequest.sessionId);
      expect(response.customerReply).toBeDefined();
      expect(response.aiAnalysis).toBeDefined();
      expect(response.techniqueNode).toBeDefined();
      expect(response.nextSuggestions).toBeInstanceOf(Array);
    });

    it('should handle empty message gracefully', async () => {
      const requestWithEmptyMessage = {
        ...mockRequest,
        message: '',
      };

      await expect(dialogueEngine.processDialogue(requestWithEmptyMessage))
        .rejects.toThrow();
    });

    it('should maintain conversation context across turns', async () => {
      // First turn
      const firstResponse = await dialogueEngine.processDialogue(mockRequest);
      expect(firstResponse).toBeDefined();

      // Second turn
      const secondRequest = {
        ...mockRequest,
        message: '能否詳細說明一下價格?',
      };
      
      const secondResponse = await dialogueEngine.processDialogue(secondRequest);
      expect(secondResponse).toBeDefined();
      expect(secondResponse.sessionId).toBe(mockRequest.sessionId);
    });

    it('should analyze different sales techniques correctly', async () => {
      const techniques: SalesTechnique[] = ['SLS', 'AIDA', 'SPIN', 'Challenger', 'FAB', 'GPCT'];

      for (const technique of techniques) {
        const request = {
          ...mockRequest,
          selectedTechnique: technique,
          message: `Testing ${technique} technique`,
        };

        const response = await dialogueEngine.processDialogue(request);
        expect(response.techniqueNode.technique).toBe(technique);
      }
    });

    it('should handle customer mood changes', async () => {
      // Start with neutral message
      const neutralResponse = await dialogueEngine.processDialogue(mockRequest);
      expect(neutralResponse).toBeDefined();

      // Send positive message
      const positiveRequest = {
        ...mockRequest,
        message: '這聽起來很有趣，我很喜歡這個想法',
      };
      
      const positiveResponse = await dialogueEngine.processDialogue(positiveRequest);
      expect(positiveResponse).toBeDefined();

      // Send negative message
      const negativeRequest = {
        ...mockRequest,
        message: '我不太確定，這個方案有很多問題',
      };
      
      const negativeResponse = await dialogueEngine.processDialogue(negativeRequest);
      expect(negativeResponse).toBeDefined();
    });
  });

  describe('session management', () => {
    it('should create new context for new session', async () => {
      const newSessionRequest = {
        ...mockRequest,
        sessionId: 'new-session-456',
      };

      const response = await dialogueEngine.processDialogue(newSessionRequest);
      expect(response.sessionId).toBe('new-session-456');
    });

    it('should cleanup expired sessions', () => {
      expect(() => dialogueEngine.cleanupExpiredSessions()).not.toThrow();
    });

    it('should return session statistics', () => {
      const stats = dialogueEngine.getSessionStats();
      expect(stats).toHaveProperty('activeSessions');
      expect(stats).toHaveProperty('totalTurns');
      expect(typeof stats.activeSessions).toBe('number');
      expect(typeof stats.totalTurns).toBe('number');
    });
  });

  describe('error handling', () => {
    it('should handle missing customer profile', async () => {
      const invalidRequest = {
        ...mockRequest,
        customerProfile: undefined as any,
      };

      await expect(dialogueEngine.processDialogue(invalidRequest))
        .rejects.toThrow();
    });

    it('should handle invalid technique', async () => {
      const invalidRequest = {
        ...mockRequest,
        selectedTechnique: 'INVALID' as SalesTechnique,
      };

      // Should still process but may have reduced effectiveness
      const response = await dialogueEngine.processDialogue(invalidRequest);
      expect(response).toBeDefined();
    });
  });

  describe('integration with other services', () => {
    it('should integrate with RAG service for product information', async () => {
      const response = await dialogueEngine.processDialogue(mockRequest);
      expect(response.ragResults).toBeInstanceOf(Array);
    });

    it('should integrate with technique analyzer', async () => {
      const response = await dialogueEngine.processDialogue(mockRequest);
      expect(response.techniqueNode).toBeDefined();
      expect(response.techniqueNode.effectiveness).toBeGreaterThanOrEqual(0);
      expect(response.techniqueNode.effectiveness).toBeLessThanOrEqual(1);
    });

    it('should integrate with customer role service', async () => {
      const response = await dialogueEngine.processDialogue(mockRequest);
      expect(response.customerReply).toBeDefined();
      expect(response.customerReply.length).toBeGreaterThan(0);
    });
  });

  describe('performance', () => {
    it('should respond within reasonable time', async () => {
      const startTime = Date.now();
      await dialogueEngine.processDialogue(mockRequest);
      const endTime = Date.now();
      
      const responseTime = endTime - startTime;
      expect(responseTime).toBeLessThan(10000); // Less than 10 seconds
    });

    it('should handle concurrent requests', async () => {
      const promises = Array.from({ length: 5 }, (_, i) => 
        dialogueEngine.processDialogue({
          ...mockRequest,
          sessionId: `concurrent-session-${i}`,
          message: `Concurrent message ${i}`,
        })
      );

      const responses = await Promise.all(promises);
      expect(responses).toHaveLength(5);
      responses.forEach((response, i) => {
        expect(response.sessionId).toBe(`concurrent-session-${i}`);
      });
    });
  });
});

// 測試助手函數
function createMockCustomerProfile() {
  return {
    id: 'mock-customer',
    name: '測試客戶',
    industry: 'Technology',
    role: 'Manager',
    painPoints: ['測試痛點'],
    budget: 'medium' as const,
    decisionMakingStyle: 'analytical' as const,
    communicationStyle: 'direct' as const,
    objections: ['測試異議'],
  };
}

function createMockDialogueRequest(overrides: Partial<DialogueRequest> = {}): DialogueRequest {
  return {
    message: '測試訊息',
    sessionId: 'test-session',
    selectedTechnique: 'SLS',
    customerProfile: createMockCustomerProfile(),
    ...overrides,
  };
}
