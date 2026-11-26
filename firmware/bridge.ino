// ESP32 + RS485 (MAX485/auto-direction) Wi-Fi bridge: READ-ONLY Modbus RTU master.
// STATUS: written but NOT compiled or tested on hardware. Library: "ModbusMaster" by Doc Walker.
// Wiring (example): ESP32 GPIO17 -> RS485 DI(TX), GPIO16 -> RO(RX), GPIO4 -> DE+RE tied together.
#include <WiFi.h>
#include <WebServer.h>
#include <ModbusMaster.h>
const char* AP_SSID="ChillerBridge"; const char* AP_PASS="12345678"; // change it
const uint32_t BAUD=19200; const uint32_t CFG=SERIAL_8E1; // Trane UC800 default: 19200, even, 1 stop
const int DE_RE=4;
WebServer srv(80); ModbusMaster mb;
void pre(){digitalWrite(DE_RE,HIGH);} void post(){digitalWrite(DE_RE,LOW);}
void cors(){srv.sendHeader("Access-Control-Allow-Origin","*");}
void handleRead(){
  cors(); int unit=srv.arg("unit").toInt(), fc=srv.arg("fc").toInt(), addr=srv.arg("addr").toInt(), n=srv.arg("count").toInt();
  if(n<1||n>60||(fc!=2&&fc!=3&&fc!=4)){srv.send(400,"application/json","{\"ok\":false,\"error\":\"bad params\"}");return;}
  mb.begin(unit,Serial2);
  uint8_t r=(fc==4)?mb.readInputRegisters(addr,n):(fc==2?mb.readDiscreteInputs(addr,n):mb.readHoldingRegisters(addr,n));
  if(r!=mb.ku8MBSuccess){srv.send(200,"application/json","{\"ok\":false,\"error\":\"modbus code "+String(r)+"\"}");return;}
  String o="{\"ok\":true,\"regs\":["; for(int i=0;i<n;i++){o+=String(fc==2?((mb.getResponseBuffer(i/16)>>(i%16))&1):mb.getResponseBuffer(i)); if(i<n-1)o+=",";} o+="]}";
  srv.send(200,"application/json",o);
}
void setup(){ pinMode(DE_RE,OUTPUT); digitalWrite(DE_RE,LOW);
  Serial2.begin(BAUD,CFG,16,17); mb.preTransmission(pre); mb.postTransmission(post);
  WiFi.softAP(AP_SSID,AP_PASS); srv.on("/api/read",handleRead); srv.begin(); }
void loop(){ srv.handleClient(); }
