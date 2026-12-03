export type Faq = {
  question: string;
  answer: string;
};

// The client's FAQ copy (December 2026).
export const faqs: Faq[] = [
  {
    question: "Which Ethiopian coffee origins do you offer?",
    answer:
      "Our selection includes Sidamo, Yirgacheffe and Guji. Contact us to find out which origins are currently available as green or roasted coffee.",
  },
  {
    question: "How do I choose between green and roasted coffee?",
    answer:
      "Choose green coffee if you roast your own beans or work with a roasting partner. Choose roasted coffee if you want coffee that is ready to grind and brew at home or in your café.",
  },
  {
    question: "Where does Ethiopian Coffee by Hanan Tarq roast its coffee?",
    answer:
      "We roast in Ethiopia, where our coffee is grown. We approach each origin individually to bring out its aroma, sweetness and flavour.",
  },
  {
    question: "How do Sidamo, Yirgacheffe and Guji differ in flavour?",
    answer:
      "For bright citrus and gentle sweetness, explore Sidamo. If you enjoy floral aromas and a tea-like cup, try a washed Yirgacheffe. For a fruitier cup, a natural Guji can offer ripe berry notes. The tasting notes for each selection are your best guide.",
  },
  {
    question: "How do washed and natural processing methods influence the cup?",
    answer:
      "For washed coffees, producers remove the fruit before drying the beans. The cup often has clearly defined citrus or floral notes. For naturals, producers dry the whole coffee cherry before removing the fruit. These coffees often have a fuller body and more pronounced ripe-fruit flavours.",
  },
  {
    question: "How can I request a wholesale quotation for my café, roastery or retail business?",
    answer:
      "Contact us with your business name, delivery location, preferred origin and estimated quantity. Tell us whether you need green or roasted coffee and include any pack size or delivery date you have in mind so we can confirm availability and prepare your quotation.",
  },
];
