import { useState, useMemo } from 'react';

export interface SimulationParams {
  initialParticipants: number | '';
  dailyGrowthPercent: number | '';
  dailyGrowthFixed: number | '';
  minDeposit: number | '';
  maxDeposit: number | '';
  boosterPurchasePercent: number | '';
  premiumPurchasePercent: number | '';
  reinvestPercent: number | '';
  rewardRates: Record<number, number | ''>; // days -> percentage
  termDistribution: Record<number, number | ''>; // days -> percentage of participants
  simulationDays: number | '';
}

export interface Deposit {
  id: string;
  amount: number;
  termDays: number;
  startDate: number;
  endDate: number;
  reward: number;
  totalPayout: number;
  boosterCost: number;
  boosterBonus: number;
}

export interface Participant {
  id: string;
  isPremium: boolean;
  joinDate: number;
  deposits: Deposit[];
}

export interface DailyStats {
  day: number;
  totalParticipants: number;
  newParticipants: number;
  activeDeposits: number;
  newDeposits: number;
  totalDeposited: number;
  payouts: number;
  systemLoad: number;
  totalRevenue: number; // Deposits + Boosters + Premium
  cumulativeBalance: number;
  nextDayPayout: number;
}

export interface SimulationResult {
  participants: Participant[];
  dailyStats: DailyStats[];
  finalBalance: number;
  aggregatedStats: {
    totalDeposited: number;
    totalRewards: number;
    totalPayouts: number;
    premiumCount: number;
    boosterCount: number;
    avgDeposit: number;
    minDeposit: number;
    maxDeposit: number;
    termDistribution: { name: string; count: number; amount: number }[];
  };
}

export function useSimulation() {
  const [params, setParams] = useState<SimulationParams>({
    initialParticipants: 100,
    dailyGrowthPercent: 0,
    dailyGrowthFixed: 10,
    minDeposit: 10,
    maxDeposit: 1000,
    boosterPurchasePercent: 20,
    premiumPurchasePercent: 10,
    reinvestPercent: 30,
    rewardRates: {
      1: 1.5,
      3: 5.9,
      7: 11.25,
      14: 32.7,
      30: 100,
    },
    termDistribution: {
      1: 20,
      3: 20,
      7: 20,
      14: 20,
      30: 20,
    },
    simulationDays: 60,
  });

  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);

    const runSimulation = () => {
    // Safety caps to prevent browser crash
    const initialParticipants = Math.min(Number(params.initialParticipants) || 0, 5000);
    const dailyGrowthPercent = Math.min(Number(params.dailyGrowthPercent) || 0, 100);
    const dailyGrowthFixed = Math.min(Number(params.dailyGrowthFixed) || 0, 5000);
    const minDeposit = Number(params.minDeposit) || 0;
    const maxDeposit = Number(params.maxDeposit) || 0;
    const boosterPurchasePercent = Math.min(Number(params.boosterPurchasePercent) || 0, 100);
    const premiumPurchasePercent = Math.min(Number(params.premiumPurchasePercent) || 0, 100);
    const reinvestPercent = Math.min(Number(params.reinvestPercent) || 0, 100);
    const simulationDays = Math.min(Number(params.simulationDays) || 0, 365);

    const participants: Participant[] = [];
    const dailyStats: DailyStats[] = [];
    let currentParticipantCount = initialParticipants;
    let runningBalance = 0;
    let activeDepositsCount = 0;

    // Aggregate stats trackers
    let totalDepositedAllTime = 0;
    let totalRewardsAllTime = 0;
    let totalPayoutsAllTime = 0;
    let premiumCountAllTime = 0;
    let boosterCountAllTime = 0;
    let minDepositAllTime = Infinity;
    let maxDepositAllTime = -Infinity;
    const termStats: Record<number, { count: number; amount: number }> = {};
    Object.keys(params.rewardRates).forEach(t => termStats[Number(t)] = { count: 0, amount: 0 });

    const PREMIUM_COST = 10;
    // Map of day -> array of payouts due on that day
    const payoutsByDay: Record<number, { amount: number; participantId: string }[]> = {};

    // Helper to generate a deposit
    const generateDeposit = (day: number, participantId: string, customAmount?: number): Deposit => {
      let amount = 0;
      if (customAmount !== undefined) {
        amount = Math.round(customAmount * 100) / 100;
      } else {
        // Precise uniform distribution between min and max
        amount = minDeposit + Math.random() * (maxDeposit - minDeposit);
        amount = Math.round(amount * 100) / 100;
      }

      // Track global stats
      totalDepositedAllTime += amount;
      if (amount < minDepositAllTime) minDepositAllTime = amount;
      if (amount > maxDepositAllTime) maxDepositAllTime = amount;

      const terms = Object.keys(params.rewardRates).map(Number).filter(t => !isNaN(t));
      
      // Term selection based on distribution (normalized)
      const totalWeight = terms.reduce((sum, t) => sum + (Number(params.termDistribution[t]) || 0), 0);
      let termDays = terms[0];
      if (totalWeight > 0) {
        const rand = Math.random() * totalWeight;
        let cumulative = 0;
        for (const term of terms) {
          const weight = Number(params.termDistribution[term]) || 0;
          cumulative += weight;
          if (rand <= cumulative) {
            termDays = term;
            break;
          }
        }
      } else {
        termDays = terms[Math.floor(Math.random() * terms.length)];
      }

      // Track term stats
      if (termStats[termDays]) {
        termStats[termDays].count++;
        termStats[termDays].amount += amount;
      }

      const rate = (Number(params.rewardRates[termDays]) || 0) / 100;

      let boosterCost = 0;
      if (Math.random() * 100 < boosterPurchasePercent) {
        const boosterOptions = [1, 3, 5];
        boosterCost = boosterOptions[Math.floor(Math.random() * boosterOptions.length)];
        boosterCountAllTime++;
      }

      const reward = amount * rate;
      const totalPayout = amount + reward;
      totalRewardsAllTime += reward;

      const deposit: Deposit = {
        id: Math.random().toString(36).substr(2, 9),
        amount,
        termDays,
        startDate: day,
        endDate: day + termDays,
        reward: Math.round(reward * 100) / 100,
        totalPayout: Math.round(totalPayout * 100) / 100,
        boosterCost,
        boosterBonus: 0,
      };

      // Register payout
      if (!payoutsByDay[deposit.endDate]) payoutsByDay[deposit.endDate] = [];
      payoutsByDay[deposit.endDate].push({ amount: deposit.totalPayout, participantId });
      
      activeDepositsCount++;
      return deposit;
    };

    // Initial participants
    for (let i = 0; i < initialParticipants; i++) {
      const isPremium = Math.random() * 100 < premiumPurchasePercent;
      if (isPremium) premiumCountAllTime++;

      const p: Participant = {
        id: `p-initial-${i}`,
        isPremium,
        joinDate: 0,
        deposits: [],
      };
      
      if (isPremium) runningBalance += PREMIUM_COST;

      const depositCount = isPremium ? Math.floor(Math.random() * 3) + 1 : 1;
      for (let j = 0; j < depositCount; j++) {
        const d = generateDeposit(0, p.id);
        p.deposits.push(d);
        runningBalance += d.amount + d.boosterCost;
      }
      // Only store first 1000 participants to keep UI responsive
      if (participants.length < 1000) participants.push(p);
    }

    // Simulation loop
    for (let day = 0; day <= simulationDays; day++) {
      let dailyDepositsSum = 0;
      let dailyBoosterSum = 0;
      let dailyPremiumSum = 0;
      let newDepositsCountToday = 0;
      let newParticipantsToday = 0;
      let payoutsToday = 0;

      // 1. Handle Payouts and Reinvestments
      if (day < simulationDays) {
        const todaysPayouts = payoutsByDay[day] || [];
        todaysPayouts.forEach(payout => {
          payoutsToday += payout.amount;
          totalPayoutsAllTime += payout.amount;
          activeDepositsCount--;

          if (Math.random() * 100 < reinvestPercent) {
            // We only reinvest for tracked participants or simulate it for others
            const newD = generateDeposit(day, payout.participantId, payout.amount);
            
            // Find participant in tracked list
            const p = participants.find(part => part.id === payout.participantId);
            if (p) p.deposits.push(newD);

            dailyDepositsSum += newD.amount;
            dailyBoosterSum += newD.boosterCost;
            newDepositsCountToday++;
          }
        });
      }

      // 2. Add new participants
      if (day > 0) {
        const growthFromPercent = Math.floor(currentParticipantCount * (dailyGrowthPercent / 100));
        const growth = growthFromPercent + dailyGrowthFixed;
        newParticipantsToday = growth;

        for (let i = 0; i < growth; i++) {
          const isPremium = Math.random() * 100 < premiumPurchasePercent;
          if (isPremium) premiumCountAllTime++;

          const p: Participant = {
            id: `p-day${day}-${i}`,
            isPremium,
            joinDate: day,
            deposits: [],
          };
          
          if (isPremium) dailyPremiumSum += PREMIUM_COST;

          const depositCount = isPremium ? Math.floor(Math.random() * 3) + 1 : 1;
          for (let j = 0; j < depositCount; j++) {
            const d = generateDeposit(day, p.id);
            p.deposits.push(d);
            dailyDepositsSum += d.amount;
            dailyBoosterSum += d.boosterCost;
            newDepositsCountToday++;
          }
          if (participants.length < 1000) participants.push(p);
        }
        currentParticipantCount += growth;
      } else {
        // Day 0 stats are already handled by initial loop
        dailyDepositsSum = totalDepositedAllTime;
        // Approximation for boosters/premium on day 0
        dailyBoosterSum = participants.reduce((acc, p) => acc + p.deposits.reduce((sum, d) => sum + d.boosterCost, 0), 0);
        dailyPremiumSum = participants.filter(p => p.isPremium).length * PREMIUM_COST;
        newDepositsCountToday = activeDepositsCount;
        newParticipantsToday = initialParticipants;
        runningBalance = 0;
      }

      runningBalance += dailyDepositsSum + dailyBoosterSum + dailyPremiumSum;
      runningBalance -= payoutsToday;

      let nextDayPayout = 0;
      if (day < simulationDays) {
        const tomorrowsPayouts = payoutsByDay[day + 1] || [];
        nextDayPayout = tomorrowsPayouts.reduce((sum, p) => sum + p.amount, 0);
      }

      dailyStats.push({
        day,
        totalParticipants: currentParticipantCount,
        newParticipants: newParticipantsToday,
        activeDeposits: activeDepositsCount,
        newDeposits: newDepositsCountToday,
        totalDeposited: Math.round(dailyDepositsSum * 100) / 100,
        payouts: Math.round(payoutsToday * 100) / 100,
        systemLoad: Math.round(payoutsToday * 100) / 100,
        totalRevenue: Math.round((dailyDepositsSum + dailyBoosterSum + dailyPremiumSum) * 100) / 100,
        cumulativeBalance: Math.round(runningBalance * 100) / 100,
        nextDayPayout: Math.round(nextDayPayout * 100) / 100,
      });
    }

    const termDistribution = Object.keys(params.rewardRates).map(days => ({
      name: `${days} дн.`,
      count: termStats[Number(days)]?.count || 0,
      amount: termStats[Number(days)]?.amount || 0
    }));

    setSimulationResult({ 
      participants, 
      dailyStats, 
      finalBalance: Math.round(runningBalance * 100) / 100,
      aggregatedStats: {
        totalDeposited: totalDepositedAllTime,
        totalRewards: totalRewardsAllTime,
        totalPayouts: totalPayoutsAllTime,
        premiumCount: premiumCountAllTime,
        boosterCount: boosterCountAllTime,
        avgDeposit: totalDepositedAllTime / (termDistribution.reduce((a, b) => a + b.count, 0) || 1),
        minDeposit: minDepositAllTime === Infinity ? 0 : minDepositAllTime,
        maxDeposit: maxDepositAllTime === -Infinity ? 0 : maxDepositAllTime,
        termDistribution
      }
    });
  };

  return {
    params,
    setParams,
    runSimulation,
    simulationResult,
  };
}
