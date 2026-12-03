"""Run after preparing a signed-in, non-Super-Admin test session with lovable auth-session."""
import asyncio
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await signed_in_context(browser)
        page = await context.new_page()
        await page.goto('http://localhost:8080', wait_until='networkidle')
        results = await page.evaluate('''async () => {
            const {supabase} = await import('/src/integrations/supabase/client.ts');
            const {data: session} = await supabase.auth.getSession();
            if (!session.session) throw new Error('This test requires a signed-in non-admin session');
            const sections = ['summary','delivery','fees','attendance','tests','activity','faculty','communication','attendance_sheet'];
            const denied = [];
            for (const section of sections) {
                const {error} = await supabase.rpc(`get_monthly_report_${section}`, {
                    _tuition_id:'0429015a-c9dc-450f-b592-69f877efad75', _month:'2026-11-01'
                });
                denied.push({section, denied: !!error && error.message.includes('Only Super Admins')});
            }
            await supabase.auth.signOut({scope:'local'});
            const anonymous = [];
            for (const section of sections) {
                const {error} = await supabase.rpc(`get_monthly_report_${section}`, {
                    _tuition_id:'0429015a-c9dc-450f-b592-69f877efad75', _month:'2026-11-01'
                });
                anonymous.push({section, denied: !!error});
            }
            return {denied, anonymous};
        }''')
        for row in results['denied']:
            assert row['denied'], f"Non-admin could access {row['section']}"
        for row in results['anonymous']:
            assert row['denied'], f"Anonymous visitor could access {row['section']}"
        print('PASS: all nine report endpoints reject non-admins and anonymous visitors')
        await browser.close()

asyncio.run(main())
