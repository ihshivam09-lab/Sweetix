export async function purgeCustomerData(admin: any, uid: string) {
  const anonId = 'deleted:' + uid.slice(0, 12);
  await admin
    .from('customer_orders')
    .update({
      user_id: anonId,
      customer_name: 'Deleted Customer',
      customer_email: 'deleted@anonymized.local',
      phone_number: '+910000000000',
      delivery_location: 'Anonymized upon account deletion',
      city: 'Anonymized',
      state: '',
      pincode: '000000',
      latitude: null,
      longitude: null,
      google_maps_link: null,
      last_ip_address: null,
      detected_latitude: null,
      detected_longitude: null,
      detected_location_label: null,
      updated_at: new Date().toISOString(),
    })
    .eq('user_id', uid);

  await Promise.all([
    admin.from('addresses').delete().eq('user_id', uid),
    admin.from('wishlist_items').delete().eq('user_id', uid),
    admin.from('saved_designs').delete().eq('user_id', uid),
    admin.from('reward_coupons').delete().eq('user_id', uid),
    admin.from('leaderboard').delete().eq('user_id', uid),
    admin.from('repeat_customers').delete().eq('user_id', uid),
    admin.from('customer_profiles').delete().eq('firebase_uid', uid),
    admin.from('users').delete().eq('id', uid),
  ]);
}
