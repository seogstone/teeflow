-- Apply after prisma migration in PostgreSQL.
-- Uses app.tenant_id runtime setting to scope rows.

DO $$
DECLARE
  t text;
BEGIN
  FOR t IN
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename IN (
        'venue','"user"','role','permission','user_venue_role','resource','availability_rule','blackout_window',
        'booking','booking_hold','check_in','waitlist_entry','booking_event','membership_plan','membership',
        'benefit_rule','payment_intent','payment_transaction','refund','idempotency_record','integration_connection',
        'webhook_subscription','webhook_event_log','report_export','audit_event','import_job','reconciliation_result','api_key'
      )
  LOOP
    EXECUTE format('ALTER TABLE %s ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %s', t);
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %s USING (tenant_id = current_setting(''app.tenant_id'', true))',
      t
    );
  END LOOP;
END $$;
