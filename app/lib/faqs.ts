export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
}

export interface PageFaqConfig {
  key: string;
  label: string;
  route: string;
  badge?: string;
  defaultTitle?: string;
  defaultSubtitle?: string;
}

export const PAGE_CONFIGS: PageFaqConfig[] = [
  {
    key: 'home',
    label: 'Home Page',
    route: '/',
    badge: 'Factory Overview',
    defaultTitle: 'Private Label Manufacturing FAQs',
    defaultSubtitle: 'Frequently asked questions regarding minimums, custom sampling, and export delivery.',
  },
  {
    key: 'fitness-wear',
    label: 'Fitness & Activewear',
    route: '/fitness-wear-manufacturer',
    badge: 'Activewear Production',
    defaultTitle: 'Activewear Manufacturing FAQs',
    defaultSubtitle: 'Common questions about fabric GSM, squat-proof testing, flatlock seams, and activewear sampling.',
  },
  {
    key: 'sportswear',
    label: 'Sportswear & Teamwear',
    route: '/sportswear-manufacturer',
    badge: 'Teamwear & Uniforms',
    defaultTitle: 'Sportswear & Uniforms Manufacturing FAQs',
    defaultSubtitle: 'Answers regarding sublimation durability, roster numbering, and technical performance knits.',
  },
  {
    key: 'boxing-gear',
    label: 'Boxing Gloves & Fight Gear',
    route: '/boxing-gear-manufacturer',
    badge: 'Combat Sports Gear',
    defaultTitle: 'Custom Boxing Gear FAQs',
    defaultSubtitle: 'Details about cowhide leather grades, multi-layer IMF padding, and gym equipment production.',
  },
  {
    key: 'hoodies',
    label: 'Heavyweight Hoodies & Fleece',
    route: '/hoodies-manufacturer',
    badge: 'Fleece & French Terry',
    defaultTitle: 'Heavyweight Hoodies & Fleece FAQs',
    defaultSubtitle: 'Information on combed cotton fleece GSM, shrinkage control, drawcords, and custom hardware.',
  },
  {
    key: 'streetwear',
    label: 'Streetwear & Outerwear',
    route: '/streetwear-manufacturer',
    badge: 'Luxury Streetwear',
    defaultTitle: 'Custom Streetwear Manufacturing FAQs',
    defaultSubtitle: 'Guidance on oversized patterns, vintage enzyme washes, 3D puff prints, and luxury details.',
  },
  {
    key: 'mma-gear',
    label: 'MMA, BJJ Gis & Fightwear',
    route: '/mma-gear',
    badge: 'MMA & Grappling Wear',
    defaultTitle: 'MMA & Combat Gear FAQs',
    defaultSubtitle: 'Insights into pearl weave BJJ gis, 4-way stretch fight shorts, and sublimated compression rashguards.',
  },
  {
    key: 'tracksuits',
    label: 'Tracksuits & Warmups',
    route: '/tracksuits-manufacturer',
    badge: 'OEM Tracksuit Production',
    defaultTitle: 'Tracksuits & Warm-Ups Manufacturing FAQs',
    defaultSubtitle: 'Answers to common questions about poly-tricot, French Terry sets, ankle zippers, and club warmups.',
  },
  {
    key: 'compression-wear',
    label: 'Compression Wear & Baselayers',
    route: '/compression-wear',
    badge: 'Technical Baselayers',
    defaultTitle: 'Compression Wear & Baselayers FAQs',
    defaultSubtitle: 'Frequently asked questions about graduated compression, flatlock construction, and thermal fabrics.',
  },
  {
    key: 'boxing-wear',
    label: 'Boxing Apparel & Robes',
    route: '/boxing-wear-manufacturer',
    badge: 'Championship Fightwear',
    defaultTitle: 'Boxing Apparel & Fight Robe FAQs',
    defaultSubtitle: 'Answers about luxury stretch satin fight trunks, walkout robes, and custom tackle twill embroidery.',
  },
  {
    key: 'jeans',
    label: 'Jeans & Denim Manufacturing',
    route: '/jeans-manufacturer',
    badge: 'Denim & Utility',
    defaultTitle: 'Custom Denim & Jeans Manufacturing FAQs',
    defaultSubtitle: 'Information regarding rigid and stretch denim weights, vintage wash effects, and custom metal hardware.',
  },
  {
    key: 'private-label',
    label: 'Private Label Manufacturing',
    route: '/private-label-manufacturing',
    badge: 'Turnkey Branding',
    defaultTitle: 'Private Label Packaging & Trims FAQs',
    defaultSubtitle: 'Details about woven damask neck labels, custom hangtags, frosted EVA zip polybags, and retail packaging.',
  },
  {
    key: 'manufacturing-process',
    label: 'Manufacturing Capabilities',
    route: '/manufacturing-process',
    badge: 'Direct Sialkot Factory',
    defaultTitle: 'Apparel Manufacturing Process FAQs',
    defaultSubtitle: 'Learn about CAD pattern drafting, automatic cutting, in-line AQL 2.5 quality control, and shipping.',
  },
  {
    key: 'about-us',
    label: 'About Us & Company Overview',
    route: '/about-us',
    badge: 'Factory Heritage',
    defaultTitle: 'About Bin Rasool Enterprises FAQs',
    defaultSubtitle: 'Everything you need to know about our history, manufacturing capabilities, and export credentials.',
  },
];

export const INITIAL_FAQS_DATA: Record<string, FaqItem[]> = {
  home: [
    {
      id: 'home-1',
      question: "What is the typical MOQ for custom private label manufacturing?",
      answer: "Our standard minimum order quantity starts from 50 pieces per style/colorway across standard size ranges. For custom-dyed fabrics or unique GSM weaves, MOQs are confirmed based on fabric mill minimums."
    },
    {
      id: 'home-2',
      question: "Do you manufacture samples before bulk production?",
      answer: "Yes, absolutely. We always produce physical pre-production samples (fit sample, branding proof and material prototype) for your hands-on inspection and approval before initiating bulk production."
    },
    {
      id: 'home-3',
      question: "What custom branding and packaging options do you provide?",
      answer: "Full private labeling includes high-density silicone heat transfers, embroidery, woven damask neck labels, custom hangtags with safety pins/wax cord, branded polybags, barcodes and export-grade carton packaging."
    },
    {
      id: 'home-4',
      question: "Can Bin Rasool Enterprises export worldwide?",
      answer: "Yes, we ship globally from Sialkot, Pakistan via express courier (DHL, FedEx, UPS) with 4-7 business day delivery, as well as air freight and consolidated ocean container freight for bulk wholesale shipments to the USA, UK, Europe, Australia and Canada."
    },
    {
      id: 'home-5',
      question: "What payment terms and payment methods are supported?",
      answer: "We support secure international bank wire transfers (T/T), Letter of Credit (L/C) for commercial bulk orders and standard commercial production terms (typically 50% deposit upon sample approval and 50% balance before dispatch after final QC inspection report)."
    },
    {
      id: 'home-6',
      question: "How do you guarantee quality control (QC)?",
      answer: "Every production batch undergoes a 4-tier inspection process: fabric raw inspection (GSM, shrinkage & colorfastness), in-line stitching audits, 100% garment measurement & needle check and final packaging/label verification."
    }
  ],
  'fitness-wear': [
    {
      id: 'fitness-1',
      question: "Are your leggings guaranteed 100% squat-proof?",
      answer: "Yes. We knit performance interlock fabrics at 260-300 GSM using high-gauge circular knitting machines with 75% Nylon / 25% Spandex or 80/20 blends, ensuring zero transparency under full deep-squat stretch."
    },
    {
      id: 'fitness-2',
      question: "What stitching technology is used for activewear?",
      answer: "We utilize industrial 4-needle 6-thread flatlock stitching. Flatlock produces completely flat, seamless-feeling joints that prevent chafing against the athlete's skin during intense workouts."
    },
    {
      id: 'fitness-3',
      question: "Can you manufacture seamless activewear sets?",
      answer: "Yes, we produce seamless compression leggings and ribbed sports bra sets using Santoni circular knitting technology with targeted compression zones, contour shading and high-support waistbands."
    },
    {
      id: 'fitness-4',
      question: "Do sports bras come with removable cups and supportive elastics?",
      answer: "Yes. We incorporate custom molded removable foam bra cups, brushed anti-roll underband elastics and reinforced cross-back or racerback strap structures engineered for medium to high-impact support."
    }
  ],
  sportswear: [
    {
      id: 'sportswear-1',
      question: "How durable is dye sublimation for sports teamwear?",
      answer: "Dye sublimation bonds thermally directly into the polyester polymer chains. It will never peel, crack, fade or wash off and keeps the jersey fabric 100% breathable and lightweight."
    },
    {
      id: 'sportswear-2',
      question: "Can we include player names, individual numbers and club crests?",
      answer: "Yes! With digital sublimation, individual roster player names, numbers, club crests and multiple sponsor logos are integrated directly into the print pattern without extra per-color setup charges."
    },
    {
      id: 'sportswear-3',
      question: "What technical sportswear fabrics do you offer?",
      answer: "We stock bird-eye mesh, honeycomb moisture-wicking interlock, micro-perforated polyester, 4-way stretch ripstop for athletic shorts and brushed tricot for training tracksuits."
    }
  ],
  'boxing-gear': [
    {
      id: 'boxing-gear-1',
      question: "What leather grades and materials do you use for custom boxing gloves?",
      answer: "We manufacture gloves in full-grain A-grade cowhide leather for professional fight promotions, as well as ultra-durable microfiber synthetic leather for high-volume commercial gym training lines."
    },
    {
      id: 'boxing-gear-2',
      question: "What internal padding structure is used for impact absorption?",
      answer: "Our gloves feature multi-layer injection-molded foam (IMF) systems incorporating high-density EVA, latex foam sheets and bonded horsehair padding for knuckle protection and shock dispersion."
    },
    {
      id: 'boxing-gear-3',
      question: "Do your boxing gloves feature ergonomic thumb locks and wrist protection?",
      answer: "Yes. All sparring and competition gloves are engineered with anatomically curved attached thumbs to prevent eye pokes and sprains, paired with wide hook-and-loop velcro or traditional pro lace-up wrist closures."
    },
    {
      id: 'boxing-gear-4',
      question: "Can you produce custom gym equipment like focus mitts, Thai pads and heavy bags?",
      answer: "Yes. We supply complete commercial combat equipment packages including curved focus mitts, kick shields, heavy hanging bags and hand wraps branded with your gym or promotion logo."
    }
  ],
  hoodies: [
    {
      id: 'hoodies-1',
      question: "What fleece and Terry options are available for custom hoodies?",
      answer: "We stock 100% combed cotton French Terry (380-450 GSM), brushed back organic fleece (350-480 GSM), CVC poly-cotton blends (for cost-efficiency) and heavyweight unbrushed loopback fleece."
    },
    {
      id: 'hoodies-2',
      question: "Are your hoodies pre-shrunk to prevent sizing changes after washing?",
      answer: "Yes. All our cotton fleece and Terry rolls undergo pre-shrinking and heat-setting wash tests before cutting. Garments maintain dimensional stability within international +/- 3% tolerance after standard domestic washing."
    },
    {
      id: 'hoodies-3',
      question: "Can you customize hood drawcords, metal eyelets and zippers?",
      answer: "Yes, we produce custom chunky drawcords (round, flat, wax-coated), custom engraved metal aglets (tips), branded metal eyelets and premium YKK two-way metal or nylon coil zippers for zip-up hoodies."
    },
    {
      id: 'hoodies-4',
      question: "Do you construct double-layered hoods that stand up?",
      answer: "Yes. We engineer double-lined, self-fabric 3-panel hoods that maintain structure and stand upright rather than drooping flat, giving a premium streetwear and athletic look."
    }
  ],
  streetwear: [
    {
      id: 'streetwear-1',
      question: "What fabric weights (GSM) do you offer for streetwear?",
      answer: "We specialize in luxury heavyweight textiles ranging from 280 GSM to 350 GSM for oversized drop-shoulder tees and 400 GSM to 500+ GSM 100% cotton French Terry and diagonal loop fleece for hoodies and sweatpants."
    },
    {
      id: 'streetwear-2',
      question: "Can you produce vintage, acid wash and distressed garments?",
      answer: "Yes, our wet-processing division offers enzyme stone washing, mineral acid wash, vintage sun fade, pigment dyeing, hand distressing and raw edge finishes to give garments an authentic luxury streetwear aesthetic."
    },
    {
      id: 'streetwear-3',
      question: "Which printing methods work best on heavyweight streetwear?",
      answer: "We offer 3D puff print, high-density silicone print, distressed vintage screen print, cracked ink, discharge printing (for soft breathable finish on dark cotton) and chunky chainstitch embroidery."
    },
    {
      id: 'streetwear-4',
      question: "Do you offer modern streetwear boxy and baggy fits?",
      answer: "Yes. Our pattern makers have specialized grade rules for boxy cropped tees, exaggerated drop-shoulder silhouettes, baggy wide-leg sweatpants and deep-pocket cargo pants with ribbed waistbands."
    }
  ],
  'mma-gear': [
    {
      id: 'mma-1',
      question: "What weave weights and fabrics do you use for BJJ Gis?",
      answer: "We manufacture Brazilian Jiu-Jitsu gis in 350 GSM lightweight Pearl Weave, 450 GSM competition Gold Weave, and 550 GSM double weave with 10 oz canvas or ripstop cotton pants."
    },
    {
      id: 'mma-2',
      question: "Do you manufacture competition-legal IBJJF ranked rashguards?",
      answer: "Yes, we manufacture IBJJF-compliant ranked rash guards (White, Blue, Purple, Brown, Black) in 240+ GSM 4-way stretch poly-spandex with reinforced flatlock stitching."
    },
    {
      id: 'mma-3',
      question: "What features make your MMA fight shorts durable for grappling?",
      answer: "Our fight shorts feature tear-resistant 4-way stretch crotch gussets, reinforced side slits, silicone internal waistband grips, and heavy-duty dual-direction velcro closures."
    }
  ],
  tracksuits: [
    {
      id: 'tracksuits-1',
      question: "What fabrics do you offer for custom tracksuits and warmups?",
      answer: "We offer high-density poly-tricot, 380–450 GSM combed cotton French Terry and brushed fleece, lightweight crinkle taslan nylon, 4-way stretch poly-spandex double-knits, and plush luxury velour/velvet."
    },
    {
      id: 'tracksuits-2',
      question: "Can tracksuits be customized with team colors, piping, and zippers?",
      answer: "Yes. We offer custom yarn dye color-matching, athletic shoulder/leg piping, 3M reflective trims, custom ankle zippers (reverse-coil or nylon), and custom branded metal zipper pulls."
    },
    {
      id: 'tracksuits-3',
      question: "What is your MOQ for custom private label tracksuits?",
      answer: "Our standard minimum order quantity starts from 50 sets per style/colorway with flexible size breakdowns from XS to 3XL, including physical pre-production sampling delivered via express DHL."
    },
    {
      id: 'tracksuits-4',
      question: "Do you supply separate track jackets and pants or full matching sets?",
      answer: "We produce both complete matching 2-piece tracksuit sets as well as standalone athletic track jackets and tapered zip-cuff track pants tailored to your brand's tech pack specifications."
    }
  ],
  'compression-wear': [
    {
      id: 'compression-1',
      question: "What compression pressure and fabric composition do you use?",
      answer: "We manufacture 20–25 mmHg graduated compression gear using 75% Nylon / 25% Spandex circular knit fabrics (250–280 GSM) engineered to stabilize muscle oscillation and improve circulation."
    },
    {
      id: 'compression-2',
      question: "How do you prevent skin chafing during high-intensity training?",
      answer: "Every compression garment is constructed using industrial 4-needle 6-thread flatlock seams that sit completely flush against the body, eliminating friction points."
    },
    {
      id: 'compression-3',
      question: "Can you produce padded impact compression wear for football and rugby?",
      answer: "Yes. We manufacture compression shirts and shorts with molded 9mm–10mm high-density EVA foam impact zones heat-laminated over the ribs, shoulders, sternum, and thighs."
    },
    {
      id: 'compression-4',
      question: "Do you manufacture custom compression arm and calf sleeves?",
      answer: "Yes. We produce graduated compression arm sleeves and runner calf sleeves featuring non-slip internal silicone bead grippers and targeted tendon support bands."
    }
  ],
  'boxing-wear': [
    {
      id: 'boxing-wear-1',
      question: "What fabrics and cuts are used for pro boxing trunks?",
      answer: "We craft boxing trunks from luxury heavyweight stretch satin, microfiber and velvet. Features include 4-inch multi-channel elastic waistbands, side slits for leg mobility and room for groin protection."
    },
    {
      id: 'boxing-wear-2',
      question: "Can you embroider tackle twill and metallic lettering on fight robes?",
      answer: "Yes. We specialize in 3D tackle twill applique, metallic gold/silver thread embroidery, crystal rhinestone embellishments and custom sublimated satin linings for championship walkout robes."
    },
    {
      id: 'boxing-wear-3',
      question: "Do you manufacture corner jackets and cornerman apparel?",
      answer: "Yes, we produce custom zip-up satin and microfiber cornerman jackets, coaches polos, and walkout tracksuits tailored to your fight camp identity."
    }
  ],
  jeans: [
    {
      id: 'jeans-1',
      question: "What denim weights and compositions do you manufacture?",
      answer: "We produce 10 oz to 14.5 oz denim fabrics, including 100% rigid cotton, 98/2 cotton-spandex stretch denim for slim fits and authentic selvedge denim with classic red-line edge."
    },
    {
      id: 'jeans-2',
      question: "Which denim washing and treatment techniques are available?",
      answer: "Our denim laundry capabilities include stone wash, bleach wash, vintage tinting, whisker laser patterns, enzyme wash, knee blowout distressing and resin crinkling."
    },
    {
      id: 'jeans-3',
      question: "Can we customize the leather waist patch, rivets and shank buttons?",
      answer: "Yes. We produce custom embossed genuine leather or faux leather back patches, custom cast shank buttons with your logo, anti-rust copper rivets and branded pocket bag lining prints."
    },
    {
      id: 'jeans-4',
      question: "What denim fits can you produce?",
      answer: "We craft baggy wide-leg 90s fits, relaxed tapered, straight leg, slim stretch, stacked denim and cargo utility denim jeans based on your size charts or physical reference samples."
    }
  ],
  'private-label': [
    {
      id: 'private-label-1',
      question: "What custom branding and trim options do you provide for private label clients?",
      answer: "We supply 50D high-density damask woven neck labels, tagless silicone heat transfers, satin wash care labels with legal compliance info, 400 GSM coated hangtags with embossed foil or matte finish and custom frosted EVA zipper polybags with barcode stickers."
    },
    {
      id: 'private-label-2',
      question: "What is your sample turnaround time for new private label collections?",
      answer: "Initial prototypes are completed in 7 to 10 business days upon receiving your tech pack or reference garment. Samples are dispatched worldwide via DHL Express with tracking provided within 24 hours."
    },
    {
      id: 'private-label-3',
      question: "Can you manufacture apparel from our custom tech pack or reference sample?",
      answer: "Yes. Our CAD pattern masters work directly from PDF/AI tech packs or physical benchmark samples, developing digital grading charts tailored to US, UK or EU anthropometric sizing specs."
    },
    {
      id: 'private-label-4',
      question: "What are your Minimum Order Quantities (MOQs) for custom private label orders?",
      answer: "We support emerging labels and established brands with an accessible MOQ starting from 50 pieces per style/colorway across standard size ranges (XS–3XL). For custom mill-dyed fabrics, MOQs align with fabric batch dyeing limits."
    },
    {
      id: 'private-label-5',
      question: "How do you protect my tech packs, designs and brand intellectual property?",
      answer: "We sign formal Non-Disclosure Agreements (NDAs) with all clients. Your proprietary tech packs, grading blocks, artwork and branding assets remain your exclusive property and are never shared or resold."
    }
  ],
  'manufacturing-process': [
    {
      id: 'manufacturing-1',
      question: "What manufacturing capabilities does Bin Rasool Enterprises operate in-house?",
      answer: "We operate dedicated production lines for CAD grading, automated fabric cutting, 4-needle 6-thread flatlock stitching, multi-head Tajima embroidery, screen printing, heat transfers and AQL 2.5 quality control."
    },
    {
      id: 'manufacturing-2',
      question: "What is your sample lead time before authorizing bulk production?",
      answer: "Proto samples are completed within 7 to 10 business days upon receiving your tech pack or reference sample. We ship samples globally via DHL Express (4-5 days delivery)."
    },
    {
      id: 'manufacturing-3',
      question: "What are your minimum order quantities (MOQs) for custom manufacturing?",
      answer: "Our standard MOQ starts from 50 pieces per style/colorway across standard size ranges (XS–3XL). For custom-knitted or mill-dyed fabrics, MOQs align with fabric batch requirements."
    },
    {
      id: 'manufacturing-4',
      question: "How do you ensure export quality control (AQL 2.5)?",
      answer: "Every production batch undergoes raw fabric inspection (GSM & shrinkage testing), in-line seam tensile testing, 100% garment measurement audit against grading sheets and needle-detector safety scanning."
    },
    {
      id: 'manufacturing-5',
      question: "What Incoterms and global freight options do you support?",
      answer: "We support FOB Karachi, CIF and door-to-door DDP air freight via DHL/FedEx for urgent collections, as well as consolidated ocean container freight for bulk wholesale shipments."
    }
  ],
  'about-us': [
    {
      id: 'about-1',
      question: "What kind of manufacturer is Bin Rasool Enterprises?",
      answer: "Bin Rasool Enterprises is a Sialkot-based apparel manufacturer focused on sportswear, fitness wear, boxing wear, activewear and private label production for international buyers."
    },
    {
      id: 'about-2',
      question: "Who does Bin Rasool Enterprises work with?",
      answer: "We work with startup brands, growing labels, wholesalers, online sellers, gyms, clubs and import buyers looking for category-focused apparel manufacturing."
    },
    {
      id: 'about-3',
      question: "What makes Bin Rasool Enterprises different for buyers?",
      answer: "Our positioning emphasizes focused apparel categories, clearer communication, practical sampling, private label support and export-ready production handling."
    },
    {
      id: 'about-4',
      question: "Can Bin Rasool Enterprises help with branding and packaging?",
      answer: "Yes. We support private label details such as custom labels, hang tags, packaging, logo application and product presentation for buyer-ready collections."
    },
    {
      id: 'about-5',
      question: "Is Bin Rasool Enterprises suitable for repeat production orders?",
      answer: "Yes. The manufacturing approach is designed for buyers who want a dependable partner for sampling, bulk production, quality checks and long-term order continuity."
    }
  ]
};

// Default static fallback exports for client components & server components
export const GLOBAL_FAQS: FaqItem[] = INITIAL_FAQS_DATA.home;
export const FITNESS_WEAR_FAQS: FaqItem[] = INITIAL_FAQS_DATA['fitness-wear'];
export const SPORTSWEAR_FAQS: FaqItem[] = INITIAL_FAQS_DATA.sportswear;
export const BOXING_GEAR_BULK_FAQS: FaqItem[] = INITIAL_FAQS_DATA['boxing-gear'];
export const HOODIES_FAQS: FaqItem[] = INITIAL_FAQS_DATA.hoodies;
export const STREETWEAR_FAQS: FaqItem[] = INITIAL_FAQS_DATA.streetwear;
export const BOXING_WEAR_FAQS: FaqItem[] = INITIAL_FAQS_DATA['boxing-wear'];
export const TRACKSUITS_FAQS: FaqItem[] = INITIAL_FAQS_DATA.tracksuits;
export const JEANS_DENIM_FAQS: FaqItem[] = INITIAL_FAQS_DATA.jeans;
export const COMPRESSION_WEAR_FAQS: FaqItem[] = INITIAL_FAQS_DATA['compression-wear'];

export function getFaqsForPage(pageKey: string): FaqItem[] {
  return INITIAL_FAQS_DATA[pageKey] || [];
}
