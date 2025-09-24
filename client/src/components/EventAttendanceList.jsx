import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardBody, 
  CardHeader, 
  Table, 
  TableHeader, 
  TableColumn, 
  TableBody, 
  TableRow, 
  TableCell,
  Chip,
  Button,
  Input,
  Pagination,
  Spinner,
  Alert,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  useDisclosure
} from '@nextui-org/react';
import { Search, Download, Users, Eye, QrCode } from 'lucide-react';
import api from '../services/api';
import EventQRGenerator from './EventQRGenerator';

const EventAttendanceList = ({ eventId, eventTitle }) => {
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const { isOpen: isQROpen, onOpen: onQROpen, onClose: onQRClose } = useDisclosure();

  const rowsPerPage = 10;

  const fetchAttendances = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get(`/attendances/event/${eventId}/list`);
      setAttendances(response.data.attendances);
      setTotal(response.data.total);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi khi tải danh sách điểm danh');
    }
    
    setLoading(false);
  };

  useEffect(() => {
    if (eventId) {
      fetchAttendances();
    }
  }, [eventId]);

  // Filter attendances based on search
  const filteredAttendances = attendances.filter(attendance =>
    attendance.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (attendance.member?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (attendance.member?.faculty || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (attendance.member?.class || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Paginate filtered results
  const paginatedAttendances = filteredAttendances.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const totalPages = Math.ceil(filteredAttendances.length / rowsPerPage);

  const exportToCSV = () => {
    const csvData = [
      ['Email', 'Tên', 'Khoa', 'Lớp', 'Thời gian điểm danh', 'Là thành viên'],
      ...filteredAttendances.map(attendance => [
        attendance.email,
        attendance.member?.name || 'Không có',
        attendance.member?.faculty || 'Không có',
        attendance.member?.class || 'Không có',
        new Date(attendance.time).toLocaleString('vi-VN'),
        attendance.isMember ? 'Có' : 'Không'
      ])
    ];

    const csvContent = csvData.map(row => 
      row.map(cell => `"${cell}"`).join(',')
    ).join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Danh-sach-diem-danh-${eventTitle}-${new Date().toLocaleDateString('vi-VN')}.csv`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Spinner size="lg" />
        <span className="ml-2">Đang tải danh sách...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5" />
            <div>
              <h3 className="text-lg font-bold">Danh sách điểm danh</h3>
              <p className="text-sm text-gray-600">{eventTitle}</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button
              color="primary"
              startContent={<QrCode />}
              onClick={onQROpen}
              size="sm"
            >
              Tạo QR
            </Button>
            <Button
              color="success"
              startContent={<Download />}
              onClick={exportToCSV}
              disabled={filteredAttendances.length === 0}
              size="sm"
            >
              Xuất CSV
            </Button>
          </div>
        </CardHeader>

        <CardBody>
          {error && (
            <Alert color="danger" className="mb-4">
              {error}
            </Alert>
          )}

          <div className="flex justify-between items-center mb-4">
            <Input
              placeholder="Tìm kiếm theo email, tên, khoa, lớp..."
              startContent={<Search />}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="max-w-sm"
            />
            
            <div className="flex items-center space-x-4">
              <Chip color="primary" variant="flat">
                Tổng: {filteredAttendances.length} người
              </Chip>
              <Chip color="success" variant="flat">
                Thành viên: {filteredAttendances.filter(a => a.isMember).length}
              </Chip>
              <Chip color="warning" variant="flat">
                Khách: {filteredAttendances.filter(a => !a.isMember).length}
              </Chip>
            </div>
          </div>

          <Table aria-label="Danh sách điểm danh">
            <TableHeader>
              <TableColumn>EMAIL</TableColumn>
              <TableColumn>TÊN</TableColumn>
              <TableColumn>KHOA</TableColumn>
              <TableColumn>LỚP</TableColumn>
              <TableColumn>THỜI GIAN</TableColumn>
              <TableColumn>TRẠNG THÁI</TableColumn>
            </TableHeader>
            <TableBody emptyContent="Chưa có ai điểm danh">
              {paginatedAttendances.map((attendance) => (
                <TableRow key={attendance.id}>
                  <TableCell>{attendance.email}</TableCell>
                  <TableCell>
                    {attendance.member?.name || (
                      <span className="text-gray-500 italic">Không có</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {attendance.member?.faculty || (
                      <span className="text-gray-500 italic">Không có</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {attendance.member?.class || (
                      <span className="text-gray-500 italic">Không có</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{new Date(attendance.time).toLocaleDateString('vi-VN')}</div>
                      <div className="text-gray-500">
                        {new Date(attendance.time).toLocaleTimeString('vi-VN')}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Chip
                      color={attendance.isMember ? "success" : "warning"}
                      variant="flat"
                      size="sm"
                    >
                      {attendance.isMember ? "Thành viên" : "Khách"}
                    </Chip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <div className="flex justify-center mt-4">
              <Pagination
                total={totalPages}
                page={page}
                onChange={setPage}
                showControls
                showShadow
                color="primary"
              />
            </div>
          )}
        </CardBody>
      </Card>

      <Modal isOpen={isQROpen} onClose={onQRClose} size="lg">
        <ModalContent>
          <ModalHeader>
            <h3>Tạo mã QR điểm danh</h3>
          </ModalHeader>
          <ModalBody className="pb-6">
            <EventQRGenerator 
              eventId={eventId}
              eventTitle={eventTitle}
              onClose={onQRClose}
            />
          </ModalBody>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default EventAttendanceList;
