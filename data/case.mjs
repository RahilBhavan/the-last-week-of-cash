const archives = 'https://www.sec.gov/Archives/edgar/data/886158/';

export const sources = {
  q2: { date: '2022-09-30', title: 'Q2 Form 10-Q · Consolidated Balance Sheets',
    path: '000088615822000150/bbby-20220827.htm',
    hash: 'd1a8882d50f87162d0ddbad86ce88ce532696f85be3087cfa1e67c744a55606f' },
  extension: { date: '2022-12-20', title: 'Exchange extension · Form 8-K Item 8.01',
    path: '000119312522308768/d432604d8k.htm',
    hash: '6a99127e9d2506282853a9a5492fa4e1c30c681fbd101a76a52d700fbb4ed7f4' },
  termination: { date: '2023-01-05', title: 'Exchange termination · Form 8-K Item 8.01',
    path: '000119312523002004/d427733d8k.htm',
    hash: '8190049cfabb6d0a7de4b271a6379b72d810b7520d3bc46ba254db92a3f2a80a' },
  earnings: { date: '2023-01-10', title: 'Q3 earnings · Form 8-K Exhibit 99.1',
    path: '000088615823000002/exhibit991-pressreleaseq32.htm',
    hash: 'b817e0d36c83d14f30a04e9829380e093f75860217bee9358ff13846a9a9ba4f' },
  q3: { date: '2023-01-26', title: 'Q3 Form 10-Q · Notes 1 and 12 and MD&A',
    path: '000088615823000026/bbby-20221126.htm',
    hash: '04d2ffbc9bdf7d8e12951cf2ed5c74001c8d7c6ef96f409537bc4d760112ee8e' }
};

for (const source of Object.values(sources)) source.url = archives + source.path;

export const snapshots = [
  { date: '2022-12-20', label: 'Offer extended', source: 'extension', exchangeOpen: true, exchangeDeadline: '2023-01-04',
    headline: 'The exchange is still open.',
    disclosure: 'The company extended the exchange and consent solicitations through January 4.',
    cash: { date: '2022-08-27', amount: '135.270', source: 'q2' } },
  { date: '2023-01-05', label: 'Offer terminated', source: 'termination', exchangeOpen: false,
    headline: 'The exchange falls away.',
    disclosure: 'The company terminated the offers after conditions went unsatisfied. It accepted no tendered notes.',
    cash: { date: '2022-08-27', amount: '135.270', source: 'q2' } },
  { date: '2023-01-10', label: 'Results released', source: 'earnings', exchangeOpen: false,
    headline: 'Reported cash gets a newer date.',
    disclosure: 'The third-quarter release shows $153.521m in cash as of November 26. It gives no January cash balance.',
    cash: { date: '2022-11-26', amount: '153.521', source: 'earnings' } },
  { date: '2023-01-26', label: 'Loans accelerated', source: 'q3', exchangeOpen: false,
    headline: 'The lenders call the loans.',
    disclosure: 'The 10-Q discloses that the administrative agent called the loans and required cash collateral for letters of credit on January 25.',
    cash: { date: '2022-11-26', amount: '153.521', source: 'q3' },
    acceleration: { abl: 5500, filo: 3750, lettersOfCredit: 1862, balanceDate: '2022-11-26' } }
];

export const assumptions = {
  weeks: 13,
  opening: 1600,
  burn: 120,
  floor: 250,
  delay: 0,
  waiver: false,
  pool: 10000,
  coupon: 250,
  couponDate: '2023-02-01'
};

export const options = [
  { id: 'none', name: 'No new action', lead: 0, proceeds: 0, extraBurn: 0 },
  { id: 'exchange', name: 'Debt exchange', lead: 1, proceeds: -80, extraBurn: 0 },
  { id: 'sale', name: 'Asset sale', lead: 4, proceeds: 1800, extraBurn: 30 },
  { id: 'equity', name: 'New equity', lead: 2, proceeds: 1500, extraBurn: 0 }
];
