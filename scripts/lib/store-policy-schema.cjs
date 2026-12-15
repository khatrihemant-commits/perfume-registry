'use strict';
// Existing published US policy expressed as metadata, not checkout execution.
function policies(){return {
 hasShippingService:{'@type':'ShippingService',name:'Standard US shipping',shippingConditions:[
  {'@type':'ShippingConditions',shippingDestination:{'@type':'DefinedRegion',addressCountry:'US'},orderValue:{'@type':'MonetaryAmount',currency:'USD',minValue:0,maxValue:49.99},shippingRate:{'@type':'MonetaryAmount',currency:'USD',value:7.95}},
  {'@type':'ShippingConditions',shippingDestination:{'@type':'DefinedRegion',addressCountry:'US'},orderValue:{'@type':'MonetaryAmount',currency:'USD',minValue:50},shippingRate:{'@type':'MonetaryAmount',currency:'USD',value:0}}
 ]},
 hasMerchantReturnPolicy:{'@type':'MerchantReturnPolicy',applicableCountry:'US',returnPolicyCountry:'US',returnPolicyCategory:'https://schema.org/MerchantReturnFiniteReturnWindow',merchantReturnDays:30,returnMethod:'https://schema.org/ReturnByMail',returnFees:'https://schema.org/ReturnFeesCustomerResponsibility',itemCondition:'https://schema.org/NewCondition',description:'Returns within 30 days of delivery for unopened items in original condition; customer pays return postage.',merchantReturnLink:'https://www.perfumeregistry.com/shipping-and-returns'}
};}
module.exports={policies};
