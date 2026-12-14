"""Validate the recorded local observations, including unsafe legacy behavior.
This is not a payment acceptance suite or proof of live provider receipt.
Run from this report folder after regenerating the JSON probe outputs.
"""
from pathlib import Path
import json
root=Path(__file__).resolve().parent
for label in ['main','candidate']:
    paypal={v['scenario']:v for v in json.loads((root/('payment-'+label+'.json')).read_text())['results']}
    stripe={v['scenario']:v for v in json.loads((root/('stripe-'+label+'.json')).read_text())['results']}
    completed=paypal['completed']
    assert len(completed['purchase'])==len(completed['ads'])==1
    event=completed['purchase'][0]
    assert event['currency']=='USD' and event['value']==47.95 and event['transaction_id']
    assert event['items'][0]['item_id']=='fixture' and event['items'][0]['quantity']==2
    assert event['transaction_id']==paypal['completed-second-isolated-session']['purchase'][0]['transaction_id']
    for scenario in ['pending','denied']:
        result=paypal[scenario]
        assert not result['purchase'] and not result['cart'] and result['toasts'] and result['pendingOrderId'] is None
    for scenario in ['capture-rejected','create-rejected']:
        assert not paypal[scenario]['purchase'] and paypal[scenario]['cart']=={'fixture':2}
    changed=paypal['cart-changed-after-create']
    assert changed['purchase'][0]['value']==60 and changed['mockCaptureAmount']=='47.95'
    mismatch=paypal['completed-amount-mismatch']
    assert mismatch['purchase'][0]['value']==47.95 and mismatch['mockCaptureAmount']=='1.00'
    assert paypal['duplicate-concurrent-approval']['captureCalls']==2
    assert len(stripe['succeeded']['purchase'])==len(stripe['succeeded']['ads'])==1
    assert stripe['processing']['confirmations']==1 and not stripe['processing']['purchase'] and stripe['processing']['submitDisabled']
    for scenario in ['card-declined','invalid-email','backend-503','network-rejected']:
        assert not stripe[scenario]['purchase'] and stripe[scenario]['cart']=={'fixture':2}
    assert all(result['unexpectedNetworkAttempts']==0 for result in paypal.values())
    print(label, ': 9 PayPal + 6 Stripe observations verified; NOT certification of payment safety')
