// 客戶角色服務 - 管理不同類型的客戶角色和行為
import { CustomerProfile } from '@/types/dialogue';
import { CustomerRolePresets } from '@/config/sales-sim';

export class CustomerRoleService {
  
  /**
   * 根據預設創建客戶檔案
   */
  createCustomerProfile(presetKey: keyof typeof CustomerRolePresets, customizations?: Partial<CustomerProfile>): CustomerProfile {
    const preset = CustomerRolePresets[presetKey];
    
    const baseProfile: CustomerProfile = {
      id: this.generateId('customer'),
      name: this.generateCustomerName(preset.industry, preset.role),
      industry: preset.industry,
      role: preset.role,
      painPoints: [...preset.painPoints],
      budget: preset.budget as any,
      decisionMakingStyle: preset.decisionStyle as any,
      communicationStyle: preset.communicationStyle as any,
      objections: [...preset.objections],
    };

    return { ...baseProfile, ...customizations };
  }

  /**
   * 分析客戶類型並推薦策略
   */
  analyzeCustomerType(profile: CustomerProfile): {
    type: string;
    characteristics: string[];
    recommendedTechniques: string[];
    approachStrategy: string;
  } {
    const analysis = {
      type: this.determineCustomerType(profile),
      characteristics: this.getCustomerCharacteristics(profile),
      recommendedTechniques: this.getRecommendedTechniques(profile),
      approachStrategy: this.getApproachStrategy(profile),
    };

    return analysis;
  }

  /**
   * 根據客戶行為調整檔案
   */
  updateProfileBasedOnBehavior(
    profile: CustomerProfile, 
    behaviorIndicators: {
      responseTime: number;
      questionFrequency: number;
      objectionLevel: number;
      engagementScore: number;
    }
  ): CustomerProfile {
    const updatedProfile = { ...profile };

    // 根據回應時間調整決策風格
    if (behaviorIndicators.responseTime < 1000) {
      updatedProfile.decisionMakingStyle = 'intuitive';
    } else if (behaviorIndicators.responseTime > 5000) {
      updatedProfile.decisionMakingStyle = 'analytical';
    }

    // 根據問題頻率調整溝通風格
    if (behaviorIndicators.questionFrequency > 0.5) {
      updatedProfile.communicationStyle = 'data-driven';
    }

    // 根據異議程度調整情緒狀態
    if (behaviorIndicators.objectionLevel > 0.7) {
      // 可以在這裡調整客戶情緒或添加新的痛點
    }

    return updatedProfile;
  }

  /**
   * 生成客戶回應模式
   */
  getResponsePatterns(profile: CustomerProfile): {
    typical: string[];
    positive: string[];
    negative: string[];
    questioning: string[];
  } {
    const patterns = {
      analytical: {
        typical: ['我需要看看數據', '能否提供具體的指標', '這個ROI如何計算'],
        positive: ['數據看起來不錯', '這個分析很有說服力', '我認為這值得考慮'],
        negative: ['數據不夠充分', '我需要更多證據', '這個假設有問題'],
        questioning: ['能否詳細解釋', '有沒有其他數據', '競爭對手的情況如何'],
      },
      intuitive: {
        typical: ['感覺不錯', '這聽起來有趣', '我的直覺告訴我'],
        positive: ['我喜歡這個想法', '這正是我想要的', '感覺很合適'],
        negative: ['感覺不太對', '這不符合我的期望', '直覺告訴我不行'],
        questioning: ['你覺得呢', '還有其他選擇嗎', '這真的適合我們嗎'],
      },
      consensus: {
        typical: ['我需要和團隊討論', '這需要大家的同意', '讓我征求一下意見'],
        positive: ['我認為團隊會喜歡', '這應該能獲得支持', '看起來有共識'],
        negative: ['團隊可能有顧慮', '這需要更多討論', '恐怕難以達成共識'],
        questioning: ['團隊會怎麼看', '其他人的意見如何', '實施起來複雜嗎'],
      },
      authoritative: {
        typical: ['我來決定', '這是我的判斷', '我負責這個決策'],
        positive: ['我決定採用', '這個方案可行', '就這麼定了'],
        negative: ['我不認同', '這不是我要的', '重新考慮'],
        questioning: ['為什麼選擇這個', '有什麼保證', '風險在哪裡'],
      },
    };

    return patterns[profile.decisionMakingStyle] || patterns.analytical;
  }

  /**
   * 獲取客戶異議模式
   */
  getObjectionPatterns(profile: CustomerProfile): {
    common: string[];
    triggers: string[];
    responses: string[];
  } {
    const budgetObjections = {
      low: ['預算有限', '太貴了', '需要更便宜的方案'],
      medium: ['需要評估投資回報', '預算需要審批', '分期付款可能嗎'],
      high: ['需要全面的成本分析', '要考慮總體擁有成本', '預算分配需要重新考慮'],
      enterprise: ['需要董事會批准', '要評估戰略價值', '投資決策需要長期規劃'],
    };

    const industryObjections: Record<string, string[]> = {
      'Technology': ['技術整合復雜', '安全性考量', '維護成本高'],
      'Manufacturing': ['停機時間', '員工培訓', '生產效率影響'],
      'Retail': ['客戶體驗影響', '庫存管理', '季節性變化'],
    };

    return {
      common: profile.objections,
      triggers: budgetObjections[profile.budget] || [],
      responses: industryObjections[profile.industry] || [],
    };
  }

  private determineCustomerType(profile: CustomerProfile): string {
    const typeMatrix = {
      analytical_data: '數據驅動型決策者',
      analytical_direct: '理性分析型',
      intuitive_relationship: '關係導向型',
      intuitive_creative: '創新直覺型',
      consensus_data: '團隊協作型',
      consensus_relationship: '共識建設型',
      authoritative_direct: '權威決斷型',
      authoritative_data: '專業權威型',
    };

    const key = `${profile.decisionMakingStyle}_${profile.communicationStyle}`;
    return typeMatrix[key as keyof typeof typeMatrix] || '混合型客戶';
  }

  private getCustomerCharacteristics(profile: CustomerProfile): string[] {
    const characteristics: string[] = [];
    
    characteristics.push(`${profile.industry}行業背景`);
    characteristics.push(`${profile.role}職位`);
    characteristics.push(`${profile.budget}預算等級`);
    characteristics.push(`${profile.decisionMakingStyle}決策風格`);
    characteristics.push(`${profile.communicationStyle}溝通方式`);
    
    if (profile.painPoints.length > 0) {
      characteristics.push(`主要痛點: ${profile.painPoints.slice(0, 2).join(', ')}`);
    }

    return characteristics;
  }

  private getRecommendedTechniques(profile: CustomerProfile): string[] {
    const techniques: string[] = [];

    // 根據決策風格推薦
    switch (profile.decisionMakingStyle) {
      case 'analytical':
        techniques.push('SPIN', 'FAB');
        break;
      case 'intuitive':
        techniques.push('AIDA', 'Challenger');
        break;
      case 'consensus':
        techniques.push('GPCT', 'SLS');
        break;
      case 'authoritative':
        techniques.push('Challenger', 'SLS');
        break;
    }

    // 根據溝通風格調整
    if (profile.communicationStyle === 'data-driven') {
      techniques.unshift('SPIN');
    }

    return [...new Set(techniques)]; // 去重
  }

  private getApproachStrategy(profile: CustomerProfile): string {
    const strategies = {
      analytical: '準備詳細數據和分析報告，重點展示ROI和量化效益',
      intuitive: '強調願景和感受，使用故事和案例來說明價值',
      consensus: '準備團隊簡報材料，強調協作和共同利益',
      authoritative: '直接切入重點，展示權威性和專業性',
    };

    const baseStrategy = strategies[profile.decisionMakingStyle];
    
    // 根據行業調整
    const industryAdjustment: Record<string, string> = {
      'Technology': '強調技術領先性和創新價值',
      'Manufacturing': '重點關注效率提升和成本節約',
      'Retail': '突出客戶體驗和市場競爭優勢',
    };

    const adjustment = industryAdjustment[profile.industry];
    
    return adjustment ? `${baseStrategy}。${adjustment}。` : `${baseStrategy}。`;
  }

  private generateCustomerName(industry: string, role: string): string {
    const names: Record<string, string[]> = {
      'Technology': ['張志明', '李雅婷', '王建華', '陳美玲'],
      'Manufacturing': ['林國雄', '黃淑芬', '吳建國', '蔡麗華'],
      'Retail': ['劉志強', '鄭雅慧', '許文龍', '楊麗萍'],
    };

    const industryNames = names[industry] || names['Technology'];
    const randomName = industryNames[Math.floor(Math.random() * industryNames.length)];
    
    return `${randomName} (${role})`;
  }

  private generateId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
