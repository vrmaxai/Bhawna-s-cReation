import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   Permanent Length Rule: 3 to 6 Lines Maximum (Strictly 20 to 50 Words)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 280;          // 20 to 50 words (3 to 6 lines) ke liye exact token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Bhawna's cReation — Mandore, Jodhpur, Rajasthan)
   Verified Address: C-96, Lal Sagar Rd, Narsingh vihar, Mandore,
                     Jodhpur, Rajasthan 342026
   Verified Phone / WhatsApp: +91 77000 02795 | Place ID: ChIJGwI0k36TQTkRZryjqYI-ZpY
   Rating: 4.8★ (170 Reviews) | Timings: Mon–Sat 11:00 AM – 8:00 PM (Sun Closed)
   100% Exact 20 Menu Categories from Google Menu Highlights:
   1. Birthday Cake              11. Kids Cakes
   2. Monogram Cake of the Day   12. Couple Theme Cakes
   3. Chocolate Cake             13. Noddy Theme Cakes
   4. Anniversary Cakes          14. Saree Theme Cakes
   5. Engagement Cakes           15. Daaru Cakes
   6. Frozen Theme Cakes         16. Princess Theme Cakes
   7. Kaju Anjeer Rolls          17. Krishna Janmashtmi Cake
   8. New Born Boy Cakes         18. Wedding Cakes
   9. Pinata Cake                19. Boss Baby Theme Cake
   10. Chocolate Brownie         20. Hookah Cakes
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Bhawna';
const SHOP_WORD = 'custom designer cake bakery and dessert studio';
const PRODUCT_WORD = 'Birthday Cake, Monogram Cake of the Day, Chocolate Cake, Anniversary Cakes, Engagement Cakes, Frozen Theme Cakes, Kaju Anjeer Rolls, New Born Boy Cakes, Pinata Cake, Chocolate Brownie, Kids Cakes, Couple Theme Cakes, Noddy Theme Cakes, Saree Theme Cakes, Daaru Cakes, Princess Theme Cakes, Krishna Janmashtmi Cake, Wedding Cakes, Boss Baby Theme Cake or Hookah Cakes';

// Complete Menu Category groups (MODEL_SERIES)
const MODEL_SERIES = [
  { n: 'birthday cake|chocolate cake|monogram cake|pinata cake|chocolate brownie', w: 10, variants: [['Birthday Cake & Chocolate Cake', 5], ['Pinata Cake & Chocolate Brownie', 5], ['Monogram Cake of the Day', 4]] },
  { n: 'wedding|anniversary|engagement|couple theme',                              w: 10, variants: [['Wedding & Engagement Cakes', 5], ['Anniversary & Couple Theme Cakes', 5]] },
  { n: 'kids|frozen|princess|boss baby|noddy|new born boy',                        w: 10, variants: [['Frozen & Princess Theme Cakes', 5], ['Boss Baby & Noddy Theme Cakes', 5], ['Kids & New Born Boy Cakes', 4]] },
  { n: 'saree theme|daaru|hookah|krishna janmashtmi|kaju anjeer',                  w: 9,  variants: [['Saree Theme & Krishna Janmashtmi Cake', 5], ['Daaru Cakes & Hookah Cakes', 4], ['Fresh Kaju Anjeer Rolls', 4]] },
];

// Dedicated Local SEO Keywords covering Narsingh Vihar, Lal Sagar Rd, Mandore & Jodhpur
const SEO_KEYWORDS = [
  'best custom cake shop in Jodhpur',
  "Bhawna's cReation Mandore Jodhpur",
  'best designer cakes on Lal Sagar Road Jodhpur',
  'birthday and theme cakes in Narsingh Vihar Jodhpur',
  'best wedding and engagement cakes in Jodhpur',
  'chocolate cake and brownies in Mandore Jodhpur',
  'pinata cake and monogram cake in Jodhpur Rajasthan',
  'kids theme cakes in Narsingh Vihar Jodhpur',
  'anniversary and couple theme cakes in Jodhpur',
  'fresh custom fondant cakes in Mandore Jodhpur',
  'kaju anjeer rolls and brownies in Jodhpur',
  'best home bakery in Jodhpur Rajasthan 342026',
  'princess and frozen theme cakes in Jodhpur',
  'top rated cake maker on Lal Sagar Road Jodhpur',
  'creative custom theme cakes in Jodhpur',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to all 20 categories + quality
const TOPICS = {
  location: {
    id: 'location',
    text: 'the easy-to-find Jodhpur location at C-96, Lal Sagar Rd in Narsingh Vihar, Mandore, Jodhpur',
    must: /jodhpur|mandore|narsingh vihar|lal sagar|rajasthan|342026|location|bakery/i,
  },
  birthday_cake: {
    id: 'birthday_cake',
    text: 'fresh, delicious Birthday Cakes with soft sponge, balanced cream and neat custom decoration',
    must: /birthday|cake|sponge|fresh|cream|celebration/i,
  },
  monogram_cake: {
    id: 'monogram_cake',
    text: 'trendy Monogram Cake of the Day shaped cleanly into custom initials or numbers with pretty toppings',
    must: /monogram|letter|number|initial|shape|cake/i,
  },
  chocolate_cake: {
    id: 'chocolate_cake',
    text: 'rich, moist Chocolate Cake with smooth chocolate ganache that melts in the mouth without feeling overly sweet',
    must: /chocolate|ganache|moist|rich|cake/i,
  },
  anniversary_cakes: {
    id: 'anniversary_cakes',
    text: 'romantic, elegant Anniversary Cakes crafted cleanly with graceful floral or custom detailing',
    must: /anniversary|romantic|elegant|cake|celebration/i,
  },
  engagement_cakes: {
    id: 'engagement_cakes',
    text: 'classy Engagement Cakes with neat ring or floral motifs that look gorgeous on the ceremony table',
    must: /engagement|ring|ceremony|elegant|cake/i,
  },
  frozen_theme: {
    id: 'frozen_theme',
    text: 'magical Frozen Theme Cakes with pretty icy-blue details, snowflakes and Elsa/Anna accents kids adore',
    must: /frozen|elsa|blue|snowflake|theme|cake/i,
  },
  kaju_anjeer_rolls: {
    id: 'kaju_anjeer_rolls',
    text: 'fresh, rich Kaju Anjeer Rolls packed with quality cashews and figs for festive gifting and sweet cravings',
    must: /kaju anjeer|anjeer|kaju|roll|rolls|mithai|sweet|dry fruit/i,
  },
  new_born_boy: {
    id: 'new_born_boy',
    text: 'adorable New Born Boy Cakes with cute baby booties, pastel blue detailing and soft fresh sponge',
    must: /new born|newborn|baby boy|boy|welcome|cute|cake/i,
  },
  pinata_cake: {
    id: 'pinata_cake',
    text: 'fun, glossy Pinata Cake with a crisp chocolate shell that breaks open cleanly to reveal tasty treats inside',
    must: /pinata|shell|hammer|break|surprise|cake/i,
  },
  chocolate_brownie: {
    id: 'chocolate_brownie',
    text: 'fudgy, loaded Chocolate Brownie with rich cocoa depth and indulgent chocolate toppings',
    must: /brownie|brownies|chocolate|fudgy|rich/i,
  },
  kids_cakes: {
    id: 'kids_cakes',
    text: 'vibrant Kids Cakes with playful cartoon detailing, bright colours and fresh kid-friendly taste',
    must: /kids|kid|child|children|cartoon|theme|cake/i,
  },
  couple_theme: {
    id: 'couple_theme',
    text: 'charming Couple Theme Cakes with cute personalised fondant figures that make milestones extra special',
    must: /couple|theme|fondant|personalised|personalized|cake/i,
  },
  noddy_theme: {
    id: 'noddy_theme',
    text: 'cute Noddy Theme Cakes with bright cheerful detailing that instantly brings a smile to little ones',
    must: /noddy|theme|cartoon|cute|cake/i,
  },
  saree_theme: {
    id: 'saree_theme',
    text: 'creative Saree Theme Cakes with realistic fondant saree pleats, gold border and jewellery accents perfect for moms and elders',
    must: /saree|pleats|fondant|border|theme|cake/i,
  },
  daaru_cakes: {
    id: 'daaru_cakes',
    text: 'creative Daaru Cakes styled like realistic wooden barrels or bottle themes that steal the show at friends’ parties',
    must: /daaru|barrel|bottle|party|theme|cake/i,
  },
  princess_theme: {
    id: 'princess_theme',
    text: 'dreamy Princess Theme Cakes topped with a golden crown and pretty pastel frosting for birthday girls',
    must: /princess|crown|tiara|pastel|theme|cake/i,
  },
  krishna_janmashtmi: {
    id: 'krishna_janmashtmi',
    text: 'festive Krishna Janmashtmi Cake decorated neatly with matki, peacock feather and Bal Gopal theme',
    must: /krishna|janmashtmi|janmashtami|matki|bal gopal|festive|cake/i,
  },
  wedding_cakes: {
    id: 'wedding_cakes',
    text: 'grand multi-tier Wedding Cakes with royal chandelier or floral detailing and super fresh taste',
    must: /wedding|tier|tiered|grand|royal|cake/i,
  },
  boss_baby: {
    id: 'boss_baby',
    text: 'super cute Boss Baby Theme Cake with neat tie, milk bottle and character detailing for 1st birthdays',
    must: /boss baby|tie|theme|first birthday|1st birthday|cake/i,
  },
  hookah_cakes: {
    id: 'hookah_cakes',
    text: 'eye-catching Hookah Cakes sculpted with realistic 3D hookah detailing that wows party guests',
    must: /hookah|3d|party|theme|cake/i,
  },
  freshness_finishing: {
    id: 'freshness_finishing',
    text: 'freshly baked sponge, neat fondant finishing and timely delivery with warm guidance from Bhawna',
    must: /fresh|sponge|taste|design|finish|finishing|bhawna|on time|delivery|hygien/i,
  },
};

// 21 Exact Synced Chips (All + all 20 exact categories from the screenshots)
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: "overall custom designer cakes, theme cakes, brownies, rolls and fresh taste experience at Bhawna's cReation Jodhpur",
    must: /cake|cakes|brownie|kaju anjeer|theme|fresh|taste|design|jodhpur|mandore|bhawna/i,
  },
  'Birthday Cake': {
    id: 'chip_birthday',
    text: 'fresh, soft and delicious custom Birthday Cake with neat finishing',
    must: /birthday|cake/i,
    forbid: /wedding|engagement|anniversary|hookah|daaru|saree|janmashtmi|kaju anjeer|brownie|pinata/i,
    strictRule: 'Focus strictly on Birthday Cake. Do NOT mention wedding, engagement, anniversary, hookah, daaru, saree, janmashtmi, kaju anjeer rolls, brownie, or pinata.',
    personas: ['a family in Jodhpur who ordered a fresh custom Birthday Cake from Bhawna’s cReation and loved both the design and soft taste'],
    buyerLines: ['You ordered a custom Birthday Cake here.'],
    openers: ["start with ordering a Birthday Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the soft fresh sponge, balanced cream sweetness and neat birthday decoration'],
    seoKeywords: ['birthday and theme cakes in Narsingh Vihar Jodhpur', 'best custom cake shop in Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Monogram Cake of the Day': {
    id: 'chip_monogram',
    text: 'stylish Monogram Cake of the Day shaped neatly into custom initials or numbers with pretty toppings',
    must: /monogram|letter|number|initial|cake/i,
    forbid: /wedding|hookah|daaru|saree|janmashtmi|kaju anjeer|boss baby|noddy|frozen/i,
    strictRule: 'Focus strictly on Monogram Cake of the Day (letter/number shaped designer cake). Do NOT mention wedding, hookah, daaru, saree, janmashtmi, kaju anjeer, boss baby, noddy, or frozen.',
    personas: ['a shopper in Jodhpur who ordered a trendy Monogram Cake of the Day and loved its crisp shape and fresh toppings'],
    buyerLines: ['You ordered a Monogram Cake of the Day here.'],
    openers: ["start with ordering the Monogram Cake of the Day at Bhawna's cReation Jodhpur"],
    middleFlows: ['mention the crisp letter/number shape, neat cream piping and fresh delicious bite'],
    seoKeywords: ['pinata cake and monogram cake in Jodhpur Rajasthan', 'best custom cake shop in Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Chocolate Cake': {
    id: 'chip_chocolate',
    text: 'rich, moist Chocolate Cake layered with smooth chocolate ganache',
    must: /chocolate|ganache|cake/i,
    forbid: /wedding|hookah|daaru|saree|janmashtmi|kaju anjeer|boss baby|noddy|frozen|princess/i,
    strictRule: 'Focus strictly on Chocolate Cake. Do NOT mention wedding, hookah, daaru, saree, janmashtmi, kaju anjeer, boss baby, noddy, frozen, or princess.',
    personas: ['a chocolate lover in Jodhpur thrilled by how moist and rich the Chocolate Cake from Bhawna’s cReation tasted'],
    buyerLines: ['You ordered a rich Chocolate Cake here.'],
    openers: ["start with ordering a Chocolate Cake from Bhawna's cReation in Mandore Jodhpur"],
    middleFlows: ['highlight the moist chocolate sponge, smooth rich ganache and balanced sweetness that everyone loved'],
    seoKeywords: ['chocolate cake and brownies in Mandore Jodhpur', 'best designer cakes on Lal Sagar Road Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Anniversary Cakes': {
    id: 'chip_anniversary',
    text: 'elegant, romantic Anniversary Cakes crafted cleanly for special milestones',
    must: /anniversary|cake/i,
    forbid: /birthday|hookah|daaru|boss baby|noddy|frozen|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Anniversary Cakes. Do NOT mention birthday, hookah, daaru, boss baby, noddy, frozen, princess, janmashtmi, or kaju anjeer.',
    personas: ['a couple or family in Jodhpur celebrating a milestone with a classy Anniversary Cake from Bhawna’s cReation'],
    buyerLines: ['You ordered an Anniversary Cake here.'],
    openers: ["start with ordering an Anniversary Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the graceful detailing, fresh creamy taste and timely pickup for the anniversary dinner'],
    seoKeywords: ['anniversary and couple theme cakes in Jodhpur', 'best custom cake shop in Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Engagement Cakes': {
    id: 'chip_engagement',
    text: 'classy Engagement Cakes with graceful ceremony detailing and fresh sponge',
    must: /engagement|cake/i,
    forbid: /birthday|hookah|daaru|boss baby|noddy|frozen|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Engagement Cakes. Do NOT mention birthday, hookah, daaru, boss baby, noddy, frozen, princess, janmashtmi, or kaju anjeer.',
    personas: ['a family in Jodhpur who ordered a customized Engagement Cake and loved how photogenic and delicious it turned out'],
    buyerLines: ['You ordered a custom Engagement Cake here.'],
    openers: ["start with ordering an Engagement Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['mention the refined finishing, neat ceremony accents and soft fresh sponge guests praised'],
    seoKeywords: ['best wedding and engagement cakes in Jodhpur', 'best designer cakes on Lal Sagar Road Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Frozen Theme Cakes': {
    id: 'chip_frozen',
    text: 'magical Frozen Theme Cakes with pastel icy-blue design and Elsa accents',
    must: /frozen|elsa|theme|cake/i,
    forbid: /wedding|engagement|anniversary|hookah|daaru|saree|boss baby|noddy|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Frozen Theme Cakes. Do NOT mention wedding, engagement, anniversary, hookah, daaru, saree, boss baby, noddy, princess, janmashtmi, or kaju anjeer.',
    personas: ['parents in Jodhpur who ordered a Frozen Theme Cake for their daughter’s birthday and saw her face light up'],
    buyerLines: ['You ordered a Frozen Theme Cake for a kid’s birthday here.'],
    openers: ["start with ordering a Frozen Theme Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the pretty icy-blue finish, neat character detailing and soft fresh taste kids loved'],
    seoKeywords: ['princess and frozen theme cakes in Jodhpur', 'kids theme cakes in Narsingh Vihar Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Kaju Anjeer Rolls': {
    id: 'chip_kaju_anjeer',
    text: 'fresh, rich Kaju Anjeer Rolls made with quality cashews and figs',
    must: /kaju anjeer|anjeer|kaju|roll|rolls/i,
    forbid: /birthday cake|wedding|engagement|hookah|daaru|saree|boss baby|noddy|frozen|princess|pinata/i,
    strictRule: 'Focus strictly on Kaju Anjeer Rolls (rich dry-fruit sweet rolls). Do NOT mention theme cakes, wedding cakes, pinata, or brownies.',
    personas: ['a festive shopper in Jodhpur who bought fresh Kaju Anjeer Rolls from Bhawna’s cReation and loved the rich dry-fruit quality'],
    buyerLines: ['You ordered fresh Kaju Anjeer Rolls here.'],
    openers: ["start with trying the fresh Kaju Anjeer Rolls from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the generous cashew-fig richness, hygienic homemade feel and balanced sweetness'],
    seoKeywords: ['kaju anjeer rolls and brownies in Jodhpur', 'best home bakery in Jodhpur Rajasthan 342026', "Bhawna's cReation Mandore Jodhpur"],
  },
  'New Born Boy Cakes': {
    id: 'chip_newborn_boy',
    text: 'adorable New Born Boy Cakes with cute pastel blue baby accents and fresh taste',
    must: /new born|newborn|baby boy|boy|cake/i,
    forbid: /wedding|engagement|anniversary|hookah|daaru|saree|boss baby|noddy|frozen|princess|kaju anjeer/i,
    strictRule: 'Focus strictly on New Born Boy Cakes. Do NOT mention wedding, engagement, anniversary, hookah, daaru, saree, boss baby, noddy, frozen, princess, or kaju anjeer.',
    personas: ['a happy family in Jodhpur welcoming their baby boy with a cute New Born Boy Cake from Bhawna’s cReation'],
    buyerLines: ['You ordered a New Born Boy Cake to celebrate welcoming a baby boy.'],
    openers: ["start with ordering a New Born Boy Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['mention the sweet pastel blue detailing, neat finishing and super fresh soft sponge'],
    seoKeywords: ['kids theme cakes in Narsingh Vihar Jodhpur', 'best custom cake shop in Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Pinata Cake': {
    id: 'chip_pinata',
    text: 'glossy heart or dome Pinata Cake with a crisp chocolate shell and surprise treats inside',
    must: /pinata|shell|cake/i,
    forbid: /wedding|engagement|hookah|daaru|saree|boss baby|noddy|frozen|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Pinata Cake (crisp chocolate shell, fun smash-open surprise). Do NOT mention wedding, hookah, daaru, saree, boss baby, noddy, frozen, princess, janmashtmi, or kaju anjeer.',
    personas: ['a customer in Jodhpur who ordered a Pinata Cake for a surprise celebration and loved smashing open the glossy chocolate shell'],
    buyerLines: ['You ordered a Pinata Cake for a birthday / surprise here.'],
    openers: ["start with ordering a Pinata Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the glossy finish, fun hammer-smash moment and tasty cake hidden inside'],
    seoKeywords: ['pinata cake and monogram cake in Jodhpur Rajasthan', 'best custom cake shop in Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Chocolate Brownie': {
    id: 'chip_brownie',
    text: 'rich, fudgy loaded Chocolate Brownie with indulgent chocolate toppings',
    must: /brownie|brownies|chocolate/i,
    forbid: /wedding|engagement|hookah|daaru|saree|boss baby|noddy|frozen|princess|janmashtmi|kaju anjeer|pinata/i,
    strictRule: 'Focus strictly on Chocolate Brownie. Do NOT mention theme cakes, wedding cakes, pinata, or kaju anjeer rolls.',
    personas: ['a dessert lover in Jodhpur who ordered loaded Chocolate Brownies from Bhawna’s cReation and loved the rich fudgy texture'],
    buyerLines: ['You ordered rich Chocolate Brownies here.'],
    openers: ["start with trying the Chocolate Brownie from Bhawna's cReation in Mandore Jodhpur"],
    middleFlows: ['highlight the dense fudgy bite, generous chocolate garnish and fresh homemade taste'],
    seoKeywords: ['chocolate cake and brownies in Mandore Jodhpur', 'kaju anjeer rolls and brownies in Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Kids Cakes': {
    id: 'chip_kids',
    text: 'colourful, creative Kids Cakes with playful designs and fresh soft sponge',
    must: /kids|kid|child|children|cake/i,
    forbid: /wedding|engagement|anniversary|hookah|daaru|saree|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Kids Cakes. Do NOT mention wedding, engagement, anniversary, hookah, daaru, saree, janmashtmi, or kaju anjeer.',
    personas: ['parents in Narsingh Vihar Jodhpur who ordered a customized Kids Cake and loved how neat and tasty it was for the party'],
    buyerLines: ['You ordered a custom Kids Cake for a birthday party here.'],
    openers: ["start with ordering a Kids Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['mention the bright neat design, soft sponge and happy smiles from all the kids at the party'],
    seoKeywords: ['kids theme cakes in Narsingh Vihar Jodhpur', 'birthday and theme cakes in Narsingh Vihar Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Couple Theme Cakes': {
    id: 'chip_couple',
    text: 'cute personalised Couple Theme Cakes with neat fondant detailing for couples',
    must: /couple|theme|cake/i,
    forbid: /hookah|daaru|boss baby|noddy|frozen|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Couple Theme Cakes. Do NOT mention hookah, daaru, boss baby, noddy, frozen, princess, janmashtmi, or kaju anjeer.',
    personas: ['a couple in Jodhpur delighted with their personalised Couple Theme Cake from Bhawna’s cReation'],
    buyerLines: ['You ordered a personalised Couple Theme Cake here.'],
    openers: ["start with ordering a Couple Theme Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the adorable custom detailing, neat finish and delicious fresh flavour'],
    seoKeywords: ['anniversary and couple theme cakes in Jodhpur', 'creative custom theme cakes in Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Noddy Theme Cakes': {
    id: 'chip_noddy',
    text: 'cheerful Noddy Theme Cakes with cute colourful cartoon detailing for little ones',
    must: /noddy|theme|cake/i,
    forbid: /wedding|engagement|anniversary|hookah|daaru|saree|boss baby|frozen|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Noddy Theme Cakes. Do NOT mention wedding, engagement, anniversary, hookah, daaru, saree, boss baby, frozen, princess, janmashtmi, or kaju anjeer.',
    personas: ['parents in Jodhpur who ordered a cute Noddy Theme Cake and loved how accurately it matched their child’s favourite character'],
    buyerLines: ['You ordered a Noddy Theme Cake for a kid’s birthday here.'],
    openers: ["start with ordering a Noddy Theme Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['mention the bright cartoon finish, neat fondant work and soft fresh taste'],
    seoKeywords: ['kids theme cakes in Narsingh Vihar Jodhpur', 'creative custom theme cakes in Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Saree Theme Cakes': {
    id: 'chip_saree',
    text: 'creative Saree Theme Cakes with realistic fondant saree pleats, gold border and jewellery accents',
    must: /saree|theme|cake/i,
    forbid: /wedding|hookah|daaru|boss baby|noddy|frozen|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Saree Theme Cakes (realistic saree drape/pleats and jewellery detailing). Do NOT mention wedding, hookah, daaru, boss baby, noddy, frozen, princess, janmashtmi, or kaju anjeer.',
    personas: ['a daughter or family in Jodhpur who surprised their mom with a Saree Theme Cake from Bhawna’s cReation and everyone admired the pleats and jewellery detailing'],
    buyerLines: ['You ordered a Saree Theme Cake for your mom / family celebration here.'],
    openers: ["start with ordering a Saree Theme Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the realistic fondant saree drape, neat gold border detailing and soft fresh taste'],
    seoKeywords: ['creative custom theme cakes in Jodhpur', 'fresh custom fondant cakes in Mandore Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Daaru Cakes': {
    id: 'chip_daaru',
    text: 'fun realistic Daaru Cakes designed like wooden barrels or bottle themes for friends’ parties',
    must: /daaru|barrel|bottle|theme|cake/i,
    forbid: /wedding|engagement|saree|boss baby|noddy|frozen|princess|janmashtmi|kaju anjeer|hookah/i,
    strictRule: 'Focus strictly on Daaru Cakes (fun barrel/bottle-themed party cakes). Do NOT mention wedding, engagement, saree, boss baby, noddy, frozen, princess, janmashtmi, kaju anjeer, or hookah.',
    personas: ['a group of friends in Jodhpur who ordered a creative Daaru Cake for a birthday party and everyone laughed and clicked photos with it'],
    buyerLines: ['You ordered a creative Daaru Cake for a friend’s birthday party here.'],
    openers: ["start with ordering a Daaru Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the realistic barrel/theme detailing, fun party vibe and surprisingly rich tasty sponge inside'],
    seoKeywords: ['creative custom theme cakes in Jodhpur', 'best custom cake shop in Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Princess Theme Cakes': {
    id: 'chip_princess',
    text: 'dreamy Princess Theme Cakes topped with a golden crown and pretty pink-gold frosting',
    must: /princess|crown|theme|cake/i,
    forbid: /wedding|engagement|anniversary|hookah|daaru|saree|boss baby|noddy|frozen|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Princess Theme Cakes (crown/tiara topper and pastel frosting). Do NOT mention wedding, engagement, anniversary, hookah, daaru, saree, boss baby, noddy, frozen, janmashtmi, or kaju anjeer.',
    personas: ['parents in Jodhpur who ordered a Princess Theme Cake with a golden crown for their daughter’s birthday and loved the neat royal finish'],
    buyerLines: ['You ordered a Princess Theme Cake for your daughter’s birthday here.'],
    openers: ["start with ordering a Princess Theme Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the pretty golden crown topper, neat pastel piping and fresh creamy flavour'],
    seoKeywords: ['princess and frozen theme cakes in Jodhpur', 'kids theme cakes in Narsingh Vihar Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Krishna Janmashtmi Cake': {
    id: 'chip_janmashtmi',
    text: 'festive Krishna Janmashtmi Cake with cute Bal Gopal, matki and peacock feather detailing',
    must: /krishna|janmashtmi|janmashtami|matki|cake/i,
    forbid: /wedding|engagement|anniversary|hookah|daaru|saree|boss baby|noddy|frozen|princess|kaju anjeer/i,
    strictRule: 'Focus strictly on Krishna Janmashtmi Cake. Do NOT mention wedding, engagement, anniversary, hookah, daaru, saree, boss baby, noddy, frozen, princess, or kaju anjeer.',
    personas: ['a family in Jodhpur celebrating Janmashtami with a pure, beautifully decorated Krishna Janmashtmi Cake from Bhawna’s cReation'],
    buyerLines: ['You ordered a Krishna Janmashtmi Cake for the festival celebration here.'],
    openers: ["start with ordering a Krishna Janmashtmi Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the festive matki and peacock-feather detailing, clean preparation and soft fresh taste'],
    seoKeywords: ['creative custom theme cakes in Jodhpur', 'best home bakery in Jodhpur Rajasthan 342026', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Wedding Cakes': {
    id: 'chip_wedding',
    text: 'grand multi-tier Wedding Cakes with elegant chandelier or floral detailing and fresh taste',
    must: /wedding|tier|tiered|cake/i,
    forbid: /birthday|hookah|daaru|saree|boss baby|noddy|frozen|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Wedding Cakes (multi-tier grand finishing and fresh taste). Do NOT mention birthday, hookah, daaru, saree, boss baby, noddy, frozen, princess, janmashtmi, or kaju anjeer.',
    personas: ['a wedding host in Jodhpur who ordered a grand multi-tier Wedding Cake from Bhawna’s cReation and loved the showstopping presentation'],
    buyerLines: ['You ordered a custom multi-tier Wedding Cake here.'],
    openers: ["start with ordering a Wedding Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the grand tiered look, neat floral/crystal finishing and fresh melt-in-mouth taste'],
    seoKeywords: ['best wedding and engagement cakes in Jodhpur', 'best designer cakes on Lal Sagar Road Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Boss Baby Theme Cake': {
    id: 'chip_boss_baby',
    text: 'cute Boss Baby Theme Cake with neat tie, milk bottle and character detailing',
    must: /boss baby|theme|cake/i,
    forbid: /wedding|engagement|anniversary|hookah|daaru|saree|noddy|frozen|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Boss Baby Theme Cake. Do NOT mention wedding, engagement, anniversary, hookah, daaru, saree, noddy, frozen, princess, janmashtmi, or kaju anjeer.',
    personas: ['parents in Jodhpur celebrating their son’s 1st birthday with a Boss Baby Theme Cake from Bhawna’s cReation'],
    buyerLines: ['You ordered a Boss Baby Theme Cake for a birthday party here.'],
    openers: ["start with ordering a Boss Baby Theme Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['mention the crisp Boss Baby tie and bottle detailing, neat fondant work and soft fresh taste'],
    seoKeywords: ['kids theme cakes in Narsingh Vihar Jodhpur', 'birthday and theme cakes in Narsingh Vihar Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
  'Hookah Cakes': {
    id: 'chip_hookah',
    text: 'eye-catching 3D Hookah Cakes sculpted realistically for trendy party celebrations',
    must: /hookah|3d|theme|cake/i,
    forbid: /wedding|engagement|anniversary|daaru|saree|boss baby|noddy|frozen|princess|janmashtmi|kaju anjeer/i,
    strictRule: 'Focus strictly on Hookah Cakes (creative 3D hookah-themed party cakes). Do NOT mention wedding, engagement, anniversary, daaru, saree, boss baby, noddy, frozen, princess, janmashtmi, or kaju anjeer.',
    personas: ['a group of friends in Jodhpur amazed by the realistic 3D Hookah Cake crafted by Bhawna’s cReation for a party'],
    buyerLines: ['You ordered a custom 3D Hookah Cake for a friend’s party here.'],
    openers: ["start with ordering a Hookah Cake from Bhawna's cReation in Jodhpur"],
    middleFlows: ['highlight the super realistic 3D hookah design, neat finishing and delicious fresh cake inside'],
    seoKeywords: ['creative custom theme cakes in Jodhpur', 'fresh custom fondant cakes in Mandore Jodhpur', "Bhawna's cReation Mandore Jodhpur"],
  },
};

const ALL_TOPICS = [
  'location', 'birthday_cake', 'monogram_cake', 'chocolate_cake', 'anniversary_cakes',
  'engagement_cakes', 'frozen_theme', 'kaju_anjeer_rolls', 'new_born_boy',
  'pinata_cake', 'chocolate_brownie', 'kids_cakes', 'couple_theme', 'noddy_theme',
  'saree_theme', 'daaru_cakes', 'princess_theme', 'krishna_janmashtmi',
  'wedding_cakes', 'boss_baby', 'hookah_cakes', 'freshness_finishing',
];

const SUPPORTING_TOPICS = ['location', 'freshness_finishing'];

const PERSONAS = [
  { id: 'jodhpur_family', cls: 'upper', text: "a family from Narsingh Vihar / Mandore Jodhpur who ordered a custom theme cake from Bhawna's cReation, delighted with both the design and fresh taste" },
  { id: 'local_mandore', cls: 'mass', text: 'a local customer from Lal Sagar Road Jodhpur, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'party_friends', cls: 'middle', text: 'a group of friends in Jodhpur ordering Pinata Cake, Chocolate Brownies or creative party theme cakes, upbeat and impressed tone' },
  { id: 'wedding_host', cls: 'upper', text: 'a family celebrating a wedding, engagement or anniversary in Jodhpur impressed by the neat fondant work and timely delivery' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense buyer, few words, says only what stood out about taste and neat design' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like Birthday Cake, Theme Cake, Pinata Cake, Chocolate Brownie, Kaju Anjeer Rolls, Wedding Cake, fresh, design, Jodhpur',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the cake or dessert you ordered (Birthday Cake, Chocolate Cake, Pinata Cake, Wedding Cake, Princess/Frozen/Boss Baby Theme Cake, Chocolate Brownie or Kaju Anjeer Rolls)',
  "start with ordering from Bhawna's cReation on Lal Sagar Road in Narsingh Vihar, Mandore, Jodhpur",
  'start with how neat the custom design and fresh the sponge tasted',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'highlight the crisp custom detailing, soft fresh sponge and balanced sweetness that guests praised',
  'mention how accurately Bhawna brought the exact theme idea to life with neat fondant and cream work',
  'describe the timely pickup/delivery, clean packaging and rich homemade flavour in Jodhpur',
];

const ENDINGS = [
  "end with a small heartfelt thanks to Bhawna and the team",
  "end by recommending Bhawna's cReation to anyone in Jodhpur looking for custom cakes",
  'end by saying you will definitely order again for the next family celebration',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You ordered a custom Birthday Cake and Chocolate Brownies here.',
  'You booked a Princess / Frozen / Boss Baby Theme Cake for a kid’s party.',
  'You ordered a Pinata Cake and Kaju Anjeer Rolls for a family celebration.',
  'You got a Wedding / Engagement / Anniversary Cake customized here.',
];

// Compact 20-50 word tone samples matching the permanent 3-to-6 line rule
const EXAMPLES = {
  ENGLISH: [
    "Ordered a custom Birthday Cake from Bhawna's cReation in Mandore Jodhpur, super fresh sponge, neat design and everyone at the party loved it.",
    "Got a Princess Theme Cake and rich Chocolate Brownies from Lal Sagar Road Narsingh Vihar, the crown detailing looked adorable and the taste was soft and balanced.",
    "Ordered a Pinata Cake and Saree Theme Cake from Bhawna's cReation in Jodhpur for our family celebration. Bhawna nailed every detail neatly, the cake was super fresh and moist, and pickup was right on time.",
  ],
  HINGLISH: [
    "mandore jodhpur me Bhawna's cReation se Birthday Cake mangwaya tha, design ekdum neat tha aur sponge bahut fresh aur tasty laga.",
    'narsingh vihar lal sagar road par Princess Theme Cake aur Chocolate Brownie li thi, decoration kamaal thi aur swad sabko pasand aaya.',
    "jodhpur me family function ke liye Bhawna's cReation se Pinata Cake aur Kaju Anjeer Rolls order kiye the. Finishing bilkul photo jaisi aayi, taste fresh aur balanced tha aur time par ready mil gaya.",
  ],
};

/* =====================================================================
   ENGINE  (Permanent 3–6 Line / 20–50 Word Rotation + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Permanent Concise Length System (3 to 6 Lines · Strictly 20 to 50 Words) ---- */
const LENGTHS = [
  {
    w: 26,
    lines: 3,
    bucket: 'compact',
    min: 20,
    max: 27,
    rule: 'STRICTLY THREE crisp lines (2 natural sentences, 20 to 27 words total). Keep it concise and punchy.',
  },
  {
    w: 30,
    lines: 4,
    bucket: 'balanced',
    min: 28,
    max: 35,
    rule: 'FOUR neat lines (2 to 3 sentences, 28 to 35 words total). Balanced, natural and specific.',
  },
  {
    w: 26,
    lines: 5,
    bucket: 'balanced',
    min: 36,
    max: 43,
    rule: 'FIVE natural lines (3 sentences, 36 to 43 words total). Share concrete cake design and taste details concisely.',
  },
  {
    w: 18,
    lines: 6,
    bucket: 'detailed',
    min: 44,
    max: 50,
    rule: 'SIX crisp lines (3 to 4 sentences, 44 to 50 words total — NEVER exceed 50 words).',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 3) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 3
        ? 'compact'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'balanced'
          : 'detailed')
    : null;

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'swad', 'taza', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'bhawna', "bhawna's", 'creation', 'jodhpur', 'mandore', 'narsingh', 'vihar',
  'lal', 'sagar', 'road', 'rajasthan', 'cake', 'cakes', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Strictly 3-6 Lines / 20-50 Words) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || "Bhawna's cReation").slice(0, 120);
  const category = String(body.category || 'CUSTOM DESIGNER CAKES & DESSERTS IN MANDORE, JODHPUR').slice(0, 200);
  const description = String(
    body.description ||
      "4.8-star custom cake bakery at C-96, Lal Sagar Rd, Narsingh Vihar, Mandore, Jodhpur, Rajasthan 342026 (Mon–Sat 11 AM – 8 PM), specializing in Birthday Cake, Monogram Cake of the Day, Chocolate Cake, Anniversary Cakes, Engagement Cakes, Frozen Theme Cakes, Kaju Anjeer Rolls, New Born Boy Cakes, Pinata Cake, Chocolate Brownie, Kids Cakes, Couple Theme Cakes, Noddy Theme Cakes, Saree Theme Cakes, Daaru Cakes, Princess Theme Cakes, Krishna Janmashtmi Cake, Wedding Cakes, Boss Baby Theme Cake and Hookah Cakes."
  ).slice(0, 600);
  const city = String(body.city || 'Narsingh Vihar, Mandore, Jodhpur').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 3);
  const isDetailed = length.bucket === 'detailed';

  const picked = !isStrictChip && chance(0.55) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  if (length.lines >= 5 && (isDetailed || chance(0.55))) {
    const bonusPool = isStrictChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];
  }

  const opener = isStrictChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real customers typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isStrictChip
    ? pick(activeChip.buyerLines) + ' '
    : chance(0.5)
      ? pick(BUYER_LINES) + ' '
      : '';

  const mentionName = chance(0.45);
  const mentionBaker = chance(0.28);
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Jodhpur / Rajasthan customer on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Cake/dessert/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You ordered from this ${SHOP_WORD} for ${isStrictChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT EXCEED 50 WORDS): ${length.rule} Stay strictly between ${length.min} and ${length.max} words (overall hard limit: 20 to 50 words max).
- Main topic: ${primaryTopic.text}.
${isStrictChip ? `- STRICT MENU BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a brief natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
- Ending: ${ending}.
- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "Bhawna's cReation" once naturally.` : '- Do not repeat the full bakery name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionBaker ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human customer praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- MENU ACCURACY: Only mention verified items from Bhawna's cReation menu (Birthday Cake, Monogram Cake of the Day, Chocolate Cake, Anniversary Cakes, Engagement Cakes, Frozen Theme Cakes, Kaju Anjeer Rolls, New Born Boy Cakes, Pinata Cake, Chocolate Brownie, Kids Cakes, Couple Theme Cakes, Noddy Theme Cakes, Saree Theme Cakes, Daaru Cakes, Princess Theme Cakes, Krishna Janmashtmi Cake, Wedding Cakes, Boss Baby Theme Cake, Hookah Cakes).
- No fake facts: no other bakery names, no exact rupee cake prices, no fake discount percentages, no technical jargon like NFC.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair (Hard 20–50 Word Cap) ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || "Bhawna's cReation"} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    const hardCap = Math.min(50, length.max + 2);
    if (words > hardCap) {
      review = trimToLimit(review, Math.min(50, length.max), stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = strict ? Math.min(50, length.max + 2) : 52;
    const minAllowed = strict ? Math.max(20, length.min - 2) : 18;

    if (words > maxAllowed) return { ok: false, error: 'Review too long (max 50 words).' };
    if (words < minAllowed) return { ok: false, error: 'Review too short (min 20 words).' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated cake category.' };
    if (/\b(nfc|pizza|burger|pasta|biryani|chicken|mutton)\b/i.test(review)) {
      return { ok: false, error: 'Mentioned non-bakery item or technical jargon.' };
    }
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
