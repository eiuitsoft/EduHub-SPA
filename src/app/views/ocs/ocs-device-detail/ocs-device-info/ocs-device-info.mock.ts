import { OcsDeviceInfo } from '@/core/models/ocs/ocs-device-info';

/** Fixture dựng theo shape thật của `device_info` nhưng toàn bộ giá trị là dữ liệu giả. */
export function makeOcsDeviceInfo(overrides: Partial<OcsDeviceInfo> = {}): OcsDeviceInfo {
  return {
    status: 'success',
    device: {
      id: 7,
      name: 'PC-LAB1-05',
      uuid: 'uuid-fake-0001',
      asset_tag: 'TAG-001',
      description: null
    },
    realtime_status: {
      state: 'ONLINE',
      is_online: true,
      last_seen: '2026-11-30 08:00:00',
      seconds_ago: 12,
      client_ip: '10.0.0.5'
    },
    operating_system: {
      name: 'Windows 11 Pro',
      version: '23H2',
      arch: 'x64',
      comments: null,
      product_id: 'PID-FAKE-1',
      product_key: 'FAKE-KEY-0000-1111'
    },
    hardware: {
      system_manufacturer: 'FakeCorp',
      system_model: 'Model X',
      serial_number: 'SN-FAKE-1',
      motherboard_manufacturer: 'FakeBoard',
      motherboard_model: 'MB-1',
      motherboard_serial: 'MBSN-1',
      bios_version: '1.2.3',
      bios_date: '2024-01-01'
    },
    cpu: {
      primary_name: 'Fake CPU 3.0GHz',
      speed_mhz: 3000,
      cores: 8,
      details: [
        {
          manufacturer: 'FakeIntel',
          model: 'Fake i5',
          speed_mhz: '3000',
          cores: 8,
          threads: 8,
          current_speed: '3000',
          arch: 'x64',
          socket: 'LGA0000'
        }
      ]
    },
    memory: {
      total_mb: 16384,
      total_gb: 16,
      slots: [
        {
          capacity_mb: 8192,
          type: 'DDR4',
          speed: '3200',
          caption: 'Physical Memory',
          description: 'Physical Memory',
          slot: 0,
          serial_number: 'RAMSN-1'
        },
        {
          capacity_mb: 8192,
          type: 'DDR4',
          speed: '3200',
          caption: 'Physical Memory',
          description: 'Physical Memory',
          slot: 1,
          serial_number: 'RAMSN-2'
        }
      ]
    },
    storage: {
      drives: [
        {
          letter: 'C:',
          label: 'OS',
          type: 'Fixed',
          filesystem: 'NTFS',
          total_gb: 256,
          free_gb: 100,
          used_gb: 156,
          used_percent: 61
        }
      ],
      physical_disks: [
        {
          name: 'Disk 0',
          manufacturer: 'FakeDisk',
          model: 'SSD-1',
          size_gb: 256,
          type: 'SSD',
          serial_number: 'DSN-1',
          firmware: 'FW1'
        }
      ]
    },
    graphics: [
      { name: 'Fake GPU', chipset: 'FakeChip', memory_mb: '2048', resolution: '1920x1080' }
    ],
    networks: Array.from({ length: 12 }, (_, i) => ({
      description: `Adapter ${i}`,
      type: 'Ethernet',
      mac_address: `00:00:00:00:00:${String(i).padStart(2, '0')}`,
      ip_address: `10.0.0.${i}`,
      subnet_mask: '255.255.255.0',
      gateway: '10.0.0.1',
      subnet: '10.0.0.0',
      status: 'Up'
    })),
    antivirus: {
      product: 'Fake Defender',
      enabled: true,
      updated: false,
      realtime_protection: true,
      tamper_protection: false,
      signature_version: '1.0.0.0',
      signature_last_updated: '2026-11-29 10:00:00',
      firewall: 'ON',
      wsc_status: 'OK'
    },
    software: { count: 42 },
    meshcentral: {
      has_mesh_agent: true,
      node_id: 'node-fake-1',
      remote_url: 'https://mesh.example.test/remote?token=fake',
      full_url: 'https://mesh.example.test/full?token=fake',
      logged_in_users: ['fake.user'],
      upn_users: []
    },
    user: { last_user: 'fake.user', workgroup: 'WORKGROUP', domain: null },
    inventory: {
      last_inventory: '2026-11-29 10:00:00',
      last_contact: '2026-11-30 08:00:00',
      agent_version: '2.6.0'
    },
    screenshot: {
      has_screenshot: true,
      url: 'https://mesh.example.test/shot.png',
      updated_at: '2026-11-30 07:59:00',
      size_bytes: 1234,
      state: 'live'
    },
    recent_commands: [
      {
        id: 1,
        command: 'take_screenshot',
        params: '',
        status: 'COMPLETED',
        created_at: '2026-11-30 07:58:00',
        executed_at: '2026-11-30 07:59:00'
      },
      {
        id: 2,
        command: 'launch_app',
        params: 'app.exe',
        status: 'WEIRD',
        created_at: '2026-11-30 07:58:30',
        executed_at: null
      }
    ],
    timestamp: '2026-11-30 08:00:05',
    ...overrides
  };
}
