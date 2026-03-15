import { cardService } from '../src/api/services';

console.log('--- BankingPro API Verification ---');
console.log('Service endpoints check...');

if (typeof cardService.createCard === 'function') {
  console.log('✅ Card Creation Service initialized.');
} else {
  console.log('❌ Card Creation Service failed.');
}

console.log('Verification complete.');
