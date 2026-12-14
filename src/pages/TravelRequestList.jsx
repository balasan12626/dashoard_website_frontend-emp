import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { listTravelRequests } from "../services/travelRequestApi";
import { Card, Tag, Skeleton, Typography, Space, Button, Empty, List, Alert } from "antd";
import { PlusOutlined, ArrowRightOutlined, CarryOutOutlined, SendOutlined, HomeOutlined } from "@ant-design/icons";

const { Text } = Typography;

const statusConfig = {
  pending: { color: 'warning' },
  approved: { color: 'processing' },
  submitted: { color: 'success' },
  rejected: { color: 'error' },
};

export default function TravelRequestList() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const json = await listTravelRequests();
        setRequests(json.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="emp-page">
      <div className="emp-page-inner">
      <div className="emp-page-header">
        <div>
          <h1 className="emp-page-title"><span className="emp-title-icon"><CarryOutOutlined /></span>My Travel Requests</h1>
          <p className="emp-page-sub">Track and manage your travel bookings</p>
        </div>
        <Link to="/travel-requests/new" className="emp-btn emp-btn-primary"><PlusOutlined /> New Request</Link>
      </div>
      {error && <Alert message={error} type="error" showIcon closable style={{ marginBottom: 25 }} />}
      {loading ? (
        <Card><Skeleton active paragraph={{ rows: 4 }} /></Card>
      ) : requests.length === 0 ? (
        <div className="emp-empty">
          <div className="emp-empty-icon" aria-hidden="true"><SendOutlined /></div>
          <p className="emp-empty-title">No travel requests yet</p>
          <p className="emp-empty-text">Plan a work trip: add travellers, flights, hotels and your approver in one request.</p>
          <Link to="/travel-requests/new" className="emp-btn emp-btn-primary"><PlusOutlined /> Create your first request</Link>
        </div>
      ) : (
        <List
          dataSource={requests}
          renderItem={r => (
            <List.Item style={{ display: 'block', padding: 0, marginBottom: 16 }}>
              <Card>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <Space size={10} wrap style={{ marginBottom: 6 }}>
                      <span style={{ fontFamily: "var(--font-heading)", fontSize: 15, fontWeight: 700 }}>{r.employee_name}</span>
                      <Tag color={statusConfig[r.status]?.color}>{r.status.toUpperCase()}</Tag>
                    </Space>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      Created: {new Date(r.created_at).toLocaleString()}
                      {r.reviewed_at && ` • Reviewed: ${new Date(r.reviewed_at).toLocaleString()}`}
                    </div>
                    {r.remarks && (
                      <Alert message={r.remarks} type="warning" showIcon style={{ marginTop: 8, padding: '8px 12px' }} />
                    )}
                    {r.request_data?.reasonForTravel?.reason && (
                      <div className="emp-break" style={{ marginTop: 6, fontSize: 13, color: "var(--text-secondary)" }}>
                        Purpose: {r.request_data?.reasonForTravel?.reason}
                      </div>
                    )}
                  </div>
                  <Space size={8} wrap>
                    {r.travel_request_url && (
                      <a href={r.travel_request_url} target="_blank" rel="noopener noreferrer">
                        <Button size="small" type="primary" ghost icon={<ArrowRightOutlined />}>View on myBiz</Button>
                      </a>
                    )}
                    {r.trf_id && (
                      <Tag>TRF: {r.trf_id}</Tag>
                    )}
                  </Space>
                </div>
                {r.request_data?.services && (
                  <div style={{ marginTop: 12, display: "flex", gap: 16, flexWrap: "wrap" }}>
                    {r.request_data.services.FLIGHT?.map((f, i) => (
                      <Text key={i} type="secondary" style={{ fontSize: 13 }}>
                        <SendOutlined aria-hidden="true" /> {f.journeyDetails?.[0]?.from?.airportCode || "?"} → {f.journeyDetails?.[0]?.to?.airportCode || "?"} ({f.travelClass})
                      </Text>
                    ))}
                    {r.request_data.services.HOTEL?.map((h, i) => (
                      <Text key={i} type="secondary" style={{ fontSize: 13 }}>
                        <HomeOutlined aria-hidden="true" /> {h.cityName || h.cityCode || "?"}
                      </Text>
                    ))}
                  </div>
                )}
              </Card>
            </List.Item>
          )}
        />
      )}
      </div>
    </div>
  );
}
