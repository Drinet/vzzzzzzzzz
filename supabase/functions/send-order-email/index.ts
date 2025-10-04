import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface OrderData {
  name: string;
  email: string;
  package: string;
  hosting: boolean;
  description: string;
  domain?: string;
  orderId: string;
  sketchImages?: string[] | null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const orderData: OrderData = await req.json();

    const packagePrices: { [key: string]: string } = {
      basic: "$42",
      standard: "$68",
    };

    const hostingPrice = orderData.hosting ? "$10/month" : "Not included";

    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Order Notification</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td align="center" style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #1e3a5f 0%, #2c5282 100%); padding: 40px 30px; border-radius: 12px 12px 0 0; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 32px; font-weight: bold;">🎉 New Order Received!</h1>
            </td>
          </tr>

          <!-- Order ID Badge -->
          <tr>
            <td style="padding: 30px 30px 0 30px; text-align: center;">
              <div style="display: inline-block; background-color: #f0f9ff; border: 2px solid #0ea5e9; border-radius: 8px; padding: 12px 24px;">
                <p style="margin: 0; color: #1e3a5f; font-size: 14px; font-weight: 600; letter-spacing: 0.5px;">ORDER ID</p>
                <p style="margin: 4px 0 0 0; color: #0ea5e9; font-size: 18px; font-weight: bold; font-family: 'Courier New', monospace;">${orderData.orderId}</p>
              </div>
            </td>
          </tr>

          <!-- Customer Information -->
          <tr>
            <td style="padding: 30px;">
              <div style="background-color: #f8f9fa; border-left: 4px solid #14b8a6; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
                <h2 style="margin: 0 0 15px 0; color: #1e3a5f; font-size: 20px; font-weight: bold;">👤 Customer Details</h2>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 600; width: 100px;">Name:</td>
                    <td style="padding: 8px 0; color: #1e3a5f; font-size: 14px; font-weight: 500;">${orderData.name}</td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 600;">Email:</td>
                    <td style="padding: 8px 0; color: #0ea5e9; font-size: 14px; font-weight: 500;">
                      <a href="mailto:${orderData.email}" style="color: #0ea5e9; text-decoration: none;">${orderData.email}</a>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Package Information -->
              <div style="background-color: #fff7ed; border-left: 4px solid #fb923c; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
                <h2 style="margin: 0 0 15px 0; color: #1e3a5f; font-size: 20px; font-weight: bold;">📦 Package Details</h2>
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 600; width: 100px;">Package:</td>
                    <td style="padding: 8px 0; color: #1e3a5f; font-size: 14px; font-weight: 500;">
                      <span style="text-transform: capitalize; background-color: #fb923c; color: white; padding: 4px 12px; border-radius: 4px; font-weight: bold;">${orderData.package}</span>
                      <span style="margin-left: 10px; color: #64748b;">${packagePrices[orderData.package]}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 600;">Hosting:</td>
                    <td style="padding: 8px 0; color: #1e3a5f; font-size: 14px; font-weight: 500;">
                      ${orderData.hosting ? '<span style="color: #10b981; font-weight: bold;">✓ Yes</span>' : '<span style="color: #ef4444;">✗ No</span>'}
                      <span style="margin-left: 10px; color: #64748b;">${hostingPrice}</span>
                    </td>
                  </tr>
                  ${orderData.domain ? `
                  <tr>
                    <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 600;">Domain:</td>
                    <td style="padding: 8px 0; color: #1e3a5f; font-size: 14px; font-weight: 500;">${orderData.domain}</td>
                  </tr>
                  ` : ''}
                </table>
              </div>

              <!-- Project Description -->
              <div style="background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; border-radius: 8px; margin-bottom: ${orderData.sketchImages && orderData.sketchImages.length > 0 ? '25px' : '0'};">
                <h2 style="margin: 0 0 15px 0; color: #1e3a5f; font-size: 20px; font-weight: bold;">📝 Project Description</h2>
                <p style="margin: 0; color: #1e3a5f; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${orderData.description}</p>
              </div>

              ${orderData.sketchImages && orderData.sketchImages.length > 0 ? `
              <!-- Design Sketches -->
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; border-radius: 8px;">
                <h2 style="margin: 0 0 15px 0; color: #1e3a5f; font-size: 20px; font-weight: bold;">🎨 Customer Design Sketches</h2>
                <p style="margin: 0 0 15px 0; color: #1e3a5f; font-size: 14px;">The customer provided ${orderData.sketchImages.length} page sketch${orderData.sketchImages.length > 1 ? 'es' : ''} of their desired website layout:</p>
                ${orderData.sketchImages.map((img, index) => `
                <div style="background-color: white; padding: 15px; border-radius: 8px; margin-bottom: ${index < orderData.sketchImages.length - 1 ? '15px' : '0'};">
                  <p style="margin: 0 0 10px 0; color: #64748b; font-size: 13px; font-weight: 600;">Page ${index + 1}</p>
                  <img src="${img}" alt="Customer website sketch page ${index + 1}" style="max-width: 100%; height: auto; border: 2px solid #e5e7eb; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);" />
                </div>
                `).join('')}
              </div>
              ` : ''}
            </td>
          </tr>

          <!-- Action Button -->
          <tr>
            <td style="padding: 0 30px 30px 30px; text-align: center;">
              <a href="https://supabase.com/dashboard/project/sayfwzksmwnuihpyazpl" style="display: inline-block; background-color: #fb923c; color: white; text-decoration: none; padding: 16px 40px; border-radius: 8px; font-weight: bold; font-size: 16px; box-shadow: 0 4px 6px rgba(251, 146, 60, 0.3);">View in Dashboard →</a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8f9fa; padding: 20px 30px; border-radius: 0 0 12px 12px; text-align: center; border-top: 1px solid #e2e8f0;">
              <p style="margin: 0; color: #64748b; font-size: 12px;">This email was automatically generated by SiteSprint order system</p>
              <p style="margin: 8px 0 0 0; color: #64748b; font-size: 12px;">Order received at ${new Date().toLocaleString()}</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
    `;

    const emailText = `
New Order Received!

Order ID: ${orderData.orderId}

Customer Details:
- Name: ${orderData.name}
- Email: ${orderData.email}

Package Details:
- Package: ${orderData.package} (${packagePrices[orderData.package]})
- Hosting: ${orderData.hosting ? 'Yes' : 'No'} (${hostingPrice})
${orderData.domain ? `- Domain: ${orderData.domain}` : ''}

Project Description:
${orderData.description}

${orderData.sketchImages && orderData.sketchImages.length > 0 ? `Design Sketches: The customer provided ${orderData.sketchImages.length} page sketch${orderData.sketchImages.length > 1 ? 'es' : ''} (see HTML email for images)` : ''}

Order received at: ${new Date().toLocaleString()}
    `;

    const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY');

    if (!RESEND_API_KEY) {
      console.error('RESEND_API_KEY is not set');
      return new Response(
        JSON.stringify({ error: 'Email service not configured' }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'SiteSprint Orders <orders@updates.sitesprint.app>',
        to: ['drinet.random@gmail.com'],
        subject: `🎉 New ${orderData.package} Order from ${orderData.name}`,
        html: emailHtml,
        text: emailText,
      }),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('Resend API error:', errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to send email', details: errorText }),
        {
          status: res.status,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const data = await res.json();

    return new Response(
      JSON.stringify({ success: true, emailId: data.id }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error in send-order-email function:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});