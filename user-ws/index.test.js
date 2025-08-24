const {WebSocket} = require("ws");
const BACKEND_URL1 = "ws://localhost:8081";
const BACKEND_URL2 = "ws://localhost:8080";

describe("Chat Application",()=>{
    test("Message Sent From Room 1 Reached Participant Room 1",async()=>{
        const ws1 = new WebSocket(BACKEND_URL1);
        const ws2 = new WebSocket(BACKEND_URL2);


        // Before Sending First Ensure Both Sockets are Connected
        
        await new Promise((resolve,reject)=>{
            let count = 0;

            ws1.onopen=()=>{
                count = count + 1;
                if(count == 2){
                    resolve();
                }
            }
            ws2.onopen=()=>{
                count = count + 1;
                if(count == 2){
                    resolve();
                }
            }
        })
        

        ws1.send(JSON.stringify({
            type:"join-room",
            room:"room-1"
        }))

        ws2.send(JSON.stringify({
            type:"join-room",
            room:"room-1"
        }))

        await new Promise((resolve)=>{
            
            ws2.onmessage = ({data})=>{
                const parsedData = JSON.parse(data);
                expect(parsedData.type == "chat");
                expect(parsedData.message == "Hi There");
                resolve();
            }

            ws1.send(JSON.stringify({
                type:"chat",
                room:"room-1",
                message:"Hi There"
            }))
        })
        

        
    })
})