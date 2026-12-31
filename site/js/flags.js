/* سكينة — مفاتيح التشغيل.
   paymentsLive=false معناها: السلة والدفع جاهزين في الكود، بس الدفع مقفول ومحدش يقدر يطلب.
   ما يتفتحش غير لما: منتج حقيقي + صور حقيقية + سعر حقيقي + مورد بيشحن قطعة واحدة. */
window.SAKINA_FLAGS = {
  paymentsLive: false,
  paypalClientId: '',            // Client ID العام من حساب باي بال التجاري (ليس سرًا)
  paypalCurrency: 'USD',
  baseCurrency: 'USD'
};
