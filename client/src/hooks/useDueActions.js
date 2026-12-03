import { useState } from 'react';
import api from '../services/api';
import { useI18n } from '../i18n/I18nContext';
import { useToast } from '../components/Toast';
import { errMsg, todayYMD } from '../utils';

// Shared by the dashboard and the Due & Overdue page: SMS button, Done button, Batch SMS.
export default function useDueActions(onChange) {
  const { t } = useI18n();
  const toast = useToast();
  const [busy, setBusy] = useState('');

  function smsToast(r, phone) {
    if (r.sms_status === 'sent') toast(t('due.smsSent', { phone }), 'success');
    else if (r.sms_status === 'simulated') toast(t('due.smsSimulated'), 'info');
    else if (r.sms_status === 'skipped') toast(t('due.smsNoPhone'), 'warning');
    else toast(t('due.smsFailed'), 'error');
  }

  async function sendSms(item) {
    setBusy(`sms-${item.child_id}-${item.vaccine_id}`);
    try {
      const { data } = await api.post('/notifications/send', { child_id: item.child_id, vaccine_id: item.vaccine_id });
      smsToast(data, item.parent_phone);
      onChange?.();
    } catch (e) {
      toast(errMsg(e, t('err.generic')), 'error');
    } finally {
      setBusy('');
    }
  }

  async function markDone(item) {
    if (!window.confirm(t('due.confirmDone', { vaccine: item.vaccine_name, child: item.child_name }))) return;
    setBusy(`done-${item.child_id}-${item.vaccine_id}`);
    try {
      await api.post(`/children/${item.child_id}/vaccinations`, { vaccine_id: item.vaccine_id, date_given: todayYMD() });
      toast(t('due.doneOk'));
      onChange?.();
    } catch (e) {
      toast(errMsg(e, t('err.generic')), 'error');
    } finally {
      setBusy('');
    }
  }

  async function batch(count) {
    if (!count) return toast(t('due.nothingToSend'), 'info');
    if (!window.confirm(t('due.confirmBatch', { n: count }))) return;
    setBusy('batch');
    try {
      const { data } = await api.post('/notifications/batch');
      toast(t('due.batchOk', { n: data.created }));
      onChange?.();
    } catch (e) {
      toast(errMsg(e, t('err.generic')), 'error');
    } finally {
      setBusy('');
    }
  }

  return { sendSms, markDone, batch, busy };
}
